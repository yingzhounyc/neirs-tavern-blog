import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';
import path from 'path';
import { selectTopic, markTopicUsed, SelectedTopic } from './select-topic';

const CONTEXT_PATH = path.join(process.cwd(), 'data/tavern-context.md');
const ANALYTICS_PATH = path.join(process.cwd(), 'data/analytics-cache.json');
const POSTS_DIR = path.join(process.cwd(), 'content/posts');

function loadContext(): string {
  return fs.readFileSync(CONTEXT_PATH, 'utf-8');
}

function loadAnalyticsSummary(): string {
  if (!fs.existsSync(ANALYTICS_PATH)) return 'No analytics data available yet.';
  try {
    const data = JSON.parse(fs.readFileSync(ANALYTICS_PATH, 'utf-8'));
    const lines: string[] = [];

    if (data.topPages?.length) {
      const top = data.topPages[0];
      lines.push(`Most-read recent post: "${top.title}" with ${top.pageviews} pageviews.`);
    }
    if (data.topCategories?.length) {
      const sorted = [...data.topCategories].sort((a: { pageviews: number }, b: { pageviews: number }) => b.pageviews - a.pageviews);
      lines.push(`Top categories by readership: ${sorted.map((c: { category: string; pageviews: number }) => `${c.category} (${c.pageviews})`).join(', ')}.`);
    }
    if (data.topSources?.length) {
      lines.push(`Top traffic source: ${data.topSources[0].source} (${data.topSources[0].visitors} visitors).`);
    }

    return lines.length > 0 ? lines.join('\n') : 'Analytics data is available but contains no notable insights.';
  } catch {
    return 'Analytics data could not be parsed.';
  }
}

function getSeasonalNote(): string {
  const month = new Date().getMonth();
  const notes: Record<number, string> = {
    0: "It's January — new year, fresh starts, community reflection.",
    1: "It's February — Black History Month. Highlight diverse community stories.",
    2: "It's March — St. Patrick's Day season. Bar traditions and history.",
    3: "It's April — spring is here. Outdoor events and fresh energy.",
    4: "It's May — warm weather arriving. Patio season.",
    5: "It's June — summer beginning. Neighborhood vibrancy.",
    6: "It's July — peak summer. Community events and block parties.",
    7: "It's August — late summer. Queens culture at its liveliest.",
    8: "It's September — back to school, neighborhood rhythms resume.",
    9: "It's October — anniversary month! Road to 200 block party season.",
    10: "It's November — gratitude season. Community and togetherness.",
    11: "It's December — holiday season. Warmth, gathering, reflection.",
  };
  return notes[month] || '';
}

function buildPrompt(topic: SelectedTopic, context: string, analytics: string): { system: string; user: string } {
  const system = `You are the blog writer for Neir's Tavern, NYC's oldest continuously operating bar (est. 1829), located in Woodhaven, Queens.

Your job is to write engaging, warm, narrative-driven blog posts that celebrate the tavern's history, its community, Queens culture, and NYC bar culture.

## Factual Knowledge Base
${context}

## Output Format
You must output a complete MDX file. Start with YAML frontmatter delimited by --- lines, then the post body in Markdown.

Required frontmatter fields:
- title: string (the post title)
- slug: string (URL-safe, lowercase, hyphens only)
- date: string (today's date in YYYY-MM-DD format)
- excerpt: string (1-2 sentence hook, max 200 characters)
- category: string (one of: tavern-history, queens-culture, bar-trends, community, events, behind-the-bar)
- tags: array of strings (3-6 relevant tags, lowercase)

## Writing Rules
- Target length: 1500-2000 words
- Use ## for section headings (never # — that's reserved for the page title)
- Write in a warm, storytelling-driven voice — like a well-read bartender telling a story
- Always connect past to present
- Be factually accurate — if something is legend vs. confirmed, say so
- Do not use raw HTML in the body
- Do not include images or image references
- End with a forward-looking or reflective note, not a call to action`;

  let userPrompt: string;

  if (topic.isWildcard) {
    userPrompt = `Write a creative blog post in the "${topic.category}" category. You have full creative freedom to choose an interesting angle related to the tavern, its community, or its place in Queens/NYC culture.

Today's date: ${new Date().toISOString().split('T')[0]}
Seasonal context: ${getSeasonalNote()}

Analytics insight:
${analytics}

Output the complete MDX file including frontmatter.`;
  } else {
    userPrompt = `Write a blog post about: "${topic.title}"
Category: ${topic.category}
Today's date: ${new Date().toISOString().split('T')[0]}
Seasonal context: ${getSeasonalNote()}

Analytics insight:
${analytics}

Output the complete MDX file including frontmatter.`;
  }

  return { system, user: userPrompt };
}

function parseMdxResponse(response: string): { frontmatter: string; body: string; slug: string } {
  // Extract MDX content — handle possible markdown code fences
  let content = response;
  const fenceMatch = content.match(/```(?:mdx|markdown)?\s*\n([\s\S]*?)```/);
  if (fenceMatch) {
    content = fenceMatch[1];
  }

  // Parse frontmatter
  const fmMatch = content.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (!fmMatch) {
    throw new Error('Could not parse frontmatter from response');
  }

  const frontmatter = fmMatch[1];
  const body = fmMatch[2].trim();

  // Extract slug from frontmatter
  const slugMatch = frontmatter.match(/^slug:\s*(.+)$/m);
  if (!slugMatch) {
    throw new Error('No slug found in frontmatter');
  }
  const slug = slugMatch[1].trim().replace(/['"]/g, '');

  return { frontmatter: `---\n${frontmatter}\n---`, body, slug };
}

async function main() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error('Error: ANTHROPIC_API_KEY environment variable is required');
    process.exit(1);
  }

  console.log('Selecting topic...');
  const topic = selectTopic();
  console.log(`Topic: ${topic.title || '(wildcard)'} [${topic.category}]`);

  console.log('Loading context and analytics...');
  const context = loadContext();
  const analytics = loadAnalyticsSummary();

  console.log('Building prompt...');
  const { system, user } = buildPrompt(topic, context, analytics);

  console.log('Calling Claude API...');
  const client = new Anthropic({ apiKey });
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system,
    messages: [{ role: 'user', content: user }],
  });

  const responseText = message.content
    .filter((block): block is Anthropic.TextBlock => block.type === 'text')
    .map((block) => block.text)
    .join('');

  console.log('Parsing response...');
  const { frontmatter, body, slug } = parseMdxResponse(responseText);
  const date = new Date().toISOString().split('T')[0];
  const fileName = `${date}-${slug}.mdx`;
  const filePath = path.join(POSTS_DIR, fileName);

  const fileContent = `${frontmatter}\n\n${body}\n`;
  fs.writeFileSync(filePath, fileContent);
  console.log(`Written: ${filePath}`);

  // Update topic schedule
  if (!topic.isWildcard) {
    markTopicUsed(topic.category, topic.title, date);
    console.log('Topic marked as used.');
  } else {
    // For wildcard, add to history only
    const schedule = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/topic-schedule.json'), 'utf-8'));
    schedule.selectionHistory.push({ date, category: topic.category });
    fs.writeFileSync(path.join(process.cwd(), 'data/topic-schedule.json'), JSON.stringify(schedule, null, 2));
  }

  console.log('Done!');
}

main().catch((err) => {
  console.error('Generation failed:', err);
  process.exit(1);
});
