import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const PLAUSIBLE_API_URL = 'https://plausible.io/api/v1';
const ANALYTICS_PATH = path.join(process.cwd(), 'data/analytics-cache.json');
const POSTS_DIR = path.join(process.cwd(), 'content/posts');

interface PlausibleBreakdown {
  results: { page?: string; source?: string; visitors: number; pageviews?: number; bounce_rate?: number }[];
}

async function fetchPlausible(endpoint: string, params: Record<string, string>): Promise<unknown> {
  const apiKey = process.env.PLAUSIBLE_API_KEY;
  const siteId = process.env.PLAUSIBLE_SITE_ID;

  if (!apiKey || !siteId) {
    throw new Error('PLAUSIBLE_API_KEY and PLAUSIBLE_SITE_ID environment variables required');
  }

  const url = new URL(`${PLAUSIBLE_API_URL}${endpoint}`);
  url.searchParams.set('site_id', siteId);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  if (!res.ok) {
    throw new Error(`Plausible API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

function getPostCategoryMap(): Record<string, string> {
  const map: Record<string, string> = {};
  if (!fs.existsSync(POSTS_DIR)) return map;

  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.mdx'));
  for (const file of files) {
    const content = fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8');
    const { data } = matter(content);
    if (data.slug && data.category) {
      map[`/blog/${data.slug}`] = data.category;
    }
  }
  return map;
}

async function main() {
  console.log('Fetching analytics from Plausible...');

  try {
    // Top pages
    const topPagesData = (await fetchPlausible('/stats/breakdown', {
      period: '30d',
      property: 'event:page',
      metrics: 'visitors,pageviews,bounce_rate',
      limit: '20',
    })) as PlausibleBreakdown;

    // Top traffic sources
    const topSourcesData = (await fetchPlausible('/stats/breakdown', {
      period: '30d',
      property: 'visit:source',
      metrics: 'visitors',
      limit: '10',
    })) as PlausibleBreakdown;

    // Map pages to categories
    const categoryMap = getPostCategoryMap();
    const categoryStats: Record<string, number> = {};

    const topPages = topPagesData.results
      .filter((r) => r.page?.startsWith('/blog/'))
      .map((r) => {
        const category = categoryMap[r.page!] || 'unknown';
        categoryStats[category] = (categoryStats[category] || 0) + (r.pageviews || 0);
        return {
          page: r.page,
          title: r.page?.replace('/blog/', '').replace(/-/g, ' ') || '',
          visitors: r.visitors,
          pageviews: r.pageviews || 0,
          bounce_rate: r.bounce_rate || 0,
          category,
        };
      });

    const topCategories = Object.entries(categoryStats)
      .map(([category, pageviews]) => ({ category, pageviews }))
      .sort((a, b) => b.pageviews - a.pageviews);

    const topSources = topSourcesData.results.map((r) => ({
      source: r.source || 'Direct',
      visitors: r.visitors,
    }));

    const cache = {
      fetchedAt: new Date().toISOString(),
      period: '30d',
      topPages,
      topCategories,
      topSources,
    };

    fs.writeFileSync(ANALYTICS_PATH, JSON.stringify(cache, null, 2));
    console.log(`Analytics cached to ${ANALYTICS_PATH}`);
    console.log(`  ${topPages.length} pages, ${topSources.length} sources, ${topCategories.length} categories`);
  } catch (err) {
    if ((err as Error).message.includes('environment variables required')) {
      console.log('Plausible not configured. Writing empty analytics cache.');
      fs.writeFileSync(
        ANALYTICS_PATH,
        JSON.stringify({ fetchedAt: new Date().toISOString(), note: 'Plausible not configured' }, null, 2)
      );
    } else {
      throw err;
    }
  }
}

main().catch((err) => {
  console.error('Analytics fetch failed:', err);
  process.exit(1);
});
