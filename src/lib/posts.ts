import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import readingTime from 'reading-time';
import { CategoryKey } from './constants';

const postsDirectory = path.join(process.cwd(), 'content/posts');

export interface PostMeta {
  title: string;
  slug: string;
  date: string;
  excerpt: string;
  category: CategoryKey;
  tags: string[];
  readingTime: number;
}

export interface Post extends PostMeta {
  content: string;
}

function parsePost(fileName: string): Post {
  const filePath = path.join(postsDirectory, fileName);
  const fileContents = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(fileContents);
  const stats = readingTime(content);

  return {
    title: data.title,
    slug: data.slug || fileName.replace(/\.mdx?$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''),
    date: data.date,
    excerpt: data.excerpt || '',
    category: data.category || 'tavern-history',
    tags: data.tags || [],
    readingTime: Math.ceil(stats.minutes),
    content,
  };
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(postsDirectory)) return [];

  const fileNames = fs.readdirSync(postsDirectory).filter((f) => f.endsWith('.mdx'));
  const posts = fileNames.map((fileName) => {
    const { content: _, ...meta } = parsePost(fileName);
    return meta;
  });

  return posts.sort((a, b) => (a.date > b.date ? -1 : 1));
}

export function getPostBySlug(slug: string): Post | null {
  if (!fs.existsSync(postsDirectory)) return null;

  const fileNames = fs.readdirSync(postsDirectory).filter((f) => f.endsWith('.mdx'));
  for (const fileName of fileNames) {
    const post = parsePost(fileName);
    if (post.slug === slug) return post;
  }
  return null;
}

export function getAllSlugs(): string[] {
  return getAllPosts().map((p) => p.slug);
}

export function getPostsByCategory(category: CategoryKey): PostMeta[] {
  return getAllPosts().filter((p) => p.category === category);
}
