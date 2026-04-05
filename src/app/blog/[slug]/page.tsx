import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { compileMDX } from 'next-mdx-remote/rsc';
import { format } from 'date-fns';
import { getAllSlugs, getPostBySlug } from '@/lib/posts';
import { CATEGORIES, SITE_URL, SITE_NAME } from '@/lib/constants';
import ShareButtons from '@/components/ShareButtons';
import ReadTracker from '@/components/ReadTracker';
import Link from 'next/link';

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: 'Post Not Found' };

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `${SITE_URL}/blog/${post.slug}`,
      siteName: SITE_NAME,
      type: 'article',
      publishedTime: post.date,
      tags: post.tags,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const { content } = await compileMDX({
    source: post.content,
    options: { parseFrontmatter: false },
  });

  const category = CATEGORIES[post.category];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    url: `${SITE_URL}/blog/${post.slug}`,
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="max-w-3xl mx-auto px-4 py-12">
        {/* Post header */}
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className={`text-xs px-2 py-0.5 rounded-full ${category?.color || 'bg-ink text-cream'}`}>
              {category?.label || post.category}
            </span>
            <time className="text-sm text-ink-muted" dateTime={post.date}>
              {format(new Date(post.date), 'MMMM d, yyyy')}
            </time>
            <span className="text-sm text-ink-muted">{post.readingTime} min read</span>
          </div>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-ink leading-tight">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="text-lg text-ink-light mt-3">{post.excerpt}</p>
          )}
        </header>

        {/* Post content */}
        <div className="prose prose-lg max-w-none">
          {content}
        </div>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-8">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs bg-cream-dark text-ink-muted px-2.5 py-1 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <ShareButtons slug={post.slug} title={post.title} />
        <ReadTracker slug={post.slug} />

        <div className="mt-8">
          <Link
            href="/blog"
            className="text-sm text-whiskey hover:text-tavern-red transition-colors"
          >
            &larr; Back to all posts
          </Link>
        </div>
      </article>
    </>
  );
}
