import fs from 'fs';
import path from 'path';

interface Topic {
  title: string;
  used: boolean;
  usedDate?: string;
}

interface Category {
  weight: number;
  topics: Topic[];
}

interface TopicSchedule {
  categories: Record<string, Category>;
  seasonalOverrides: Record<string, { boostCategory: string; note: string }>;
  selectionHistory: { date: string; category: string }[];
}

interface AnalyticsCache {
  topCategories?: { category: string; pageviews: number }[];
}

export interface SelectedTopic {
  category: string;
  title: string;
  isWildcard: boolean;
}

const SCHEDULE_PATH = path.join(process.cwd(), 'data/topic-schedule.json');
const ANALYTICS_PATH = path.join(process.cwd(), 'data/analytics-cache.json');
const MAX_CONSECUTIVE = 3;
const ANALYTICS_BOOST_CAP = 0.20;
const WILDCARD_INTERVAL = 12;

function loadSchedule(): TopicSchedule {
  return JSON.parse(fs.readFileSync(SCHEDULE_PATH, 'utf-8'));
}

function loadAnalytics(): AnalyticsCache {
  if (!fs.existsSync(ANALYTICS_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(ANALYTICS_PATH, 'utf-8'));
  } catch {
    return {};
  }
}

function getConsecutiveCount(history: { date: string; category: string }[], cat: string): number {
  let count = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].category === cat) count++;
    else break;
  }
  return count;
}

function weightedRandomSelect(weights: [string, number][]): string {
  const total = weights.reduce((sum, [, w]) => sum + w, 0);
  let rand = Math.random() * total;
  for (const [key, weight] of weights) {
    rand -= weight;
    if (rand <= 0) return key;
  }
  return weights[weights.length - 1][0];
}

export function selectTopic(): SelectedTopic {
  const schedule = loadSchedule();
  const analytics = loadAnalytics();
  const month = (new Date().getMonth() + 1).toString();
  const totalPosts = schedule.selectionHistory.length;

  // Wildcard check
  if (totalPosts > 0 && totalPosts % WILDCARD_INTERVAL === 0) {
    // Pick a random category for wildcard
    const cats = Object.keys(schedule.categories);
    const cat = cats[Math.floor(Math.random() * cats.length)];
    return { category: cat, title: '', isWildcard: true };
  }

  // Build adjusted weights
  const weights: [string, number][] = [];

  for (const [catKey, catData] of Object.entries(schedule.categories)) {
    let weight = catData.weight;

    // Seasonal boost
    const seasonal = schedule.seasonalOverrides[month];
    if (seasonal && seasonal.boostCategory === catKey) {
      weight *= 1.5;
    }

    // Analytics boost (capped)
    if (analytics.topCategories) {
      const topCat = analytics.topCategories.find((c) => c.category === catKey);
      if (topCat) {
        const maxPageviews = Math.max(...analytics.topCategories.map((c) => c.pageviews));
        if (maxPageviews > 0) {
          const boost = (topCat.pageviews / maxPageviews) * ANALYTICS_BOOST_CAP;
          weight *= 1 + boost;
        }
      }
    }

    // Consecutive guard: block if used MAX_CONSECUTIVE times in a row
    if (getConsecutiveCount(schedule.selectionHistory, catKey) >= MAX_CONSECUTIVE) {
      weight = 0;
    }

    // Check if category has unused topics
    const hasUnused = catData.topics.some((t) => !t.used);
    if (!hasUnused) {
      weight *= 0.3; // Reduce but don't eliminate (wildcard can create new)
    }

    if (weight > 0) weights.push([catKey, weight]);
  }

  if (weights.length === 0) {
    // Fallback: any category
    const cats = Object.keys(schedule.categories);
    return { category: cats[0], title: '', isWildcard: true };
  }

  const selectedCategory = weightedRandomSelect(weights);
  const catTopics = schedule.categories[selectedCategory].topics;
  const unusedTopics = catTopics.filter((t) => !t.used);

  if (unusedTopics.length === 0) {
    return { category: selectedCategory, title: '', isWildcard: true };
  }

  const topic = unusedTopics[Math.floor(Math.random() * unusedTopics.length)];
  return { category: selectedCategory, title: topic.title, isWildcard: false };
}

export function markTopicUsed(category: string, title: string, date: string): void {
  const schedule = loadSchedule();

  // Mark topic as used
  const catTopics = schedule.categories[category]?.topics;
  if (catTopics) {
    const topic = catTopics.find((t) => t.title === title);
    if (topic) {
      topic.used = true;
      topic.usedDate = date;
    }
  }

  // Add to selection history
  schedule.selectionHistory.push({ date, category });

  fs.writeFileSync(SCHEDULE_PATH, JSON.stringify(schedule, null, 2));
}

// CLI mode
if (process.argv[1]?.endsWith('select-topic.ts')) {
  const dryRun = process.argv.includes('--dry-run');
  const selected = selectTopic();
  console.log('Selected topic:', JSON.stringify(selected, null, 2));
  if (!dryRun) {
    console.log('(Use --dry-run to preview without changes)');
  }
}
