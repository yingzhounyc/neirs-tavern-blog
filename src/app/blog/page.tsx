import type { Metadata } from 'next';
import { getAllPosts } from '@/lib/posts';
import PostCard from '@/components/PostCard';
import { CATEGORIES, CategoryKey } from '@/lib/constants';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'All Posts',
  description: "Read stories about the history, culture, and community of NYC's oldest bar.",
};

const POSTS_PER_PAGE = 10;

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const params = await searchParams;
  const currentPage = Math.max(1, parseInt(params.page || '1', 10));
  const activeCategory = params.category as CategoryKey | undefined;

  let allPosts = getAllPosts();
  if (activeCategory && activeCategory in CATEGORIES) {
    allPosts = allPosts.filter((p) => p.category === activeCategory);
  }

  const totalPages = Math.ceil(allPosts.length / POSTS_PER_PAGE);
  const posts = allPosts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="font-heading text-3xl font-bold text-ink mb-8">All Posts</h1>

      {/* Category filter tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Link
          href="/blog"
          className={`text-sm px-3 py-1.5 rounded-full transition-colors ${
            !activeCategory
              ? 'bg-ink text-cream'
              : 'bg-cream-dark text-ink-muted hover:bg-cream-dark/80'
          }`}
        >
          All
        </Link>
        {(Object.entries(CATEGORIES) as [CategoryKey, (typeof CATEGORIES)[CategoryKey]][]).map(
          ([key, cat]) => (
            <Link
              key={key}
              href={`/blog?category=${key}`}
              className={`text-sm px-3 py-1.5 rounded-full transition-colors ${
                activeCategory === key
                  ? cat.color
                  : 'bg-cream-dark text-ink-muted hover:bg-cream-dark/80'
              }`}
            >
              {cat.label}
            </Link>
          )
        )}
      </div>

      {/* Posts */}
      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <p className="text-center py-12 text-ink-muted">No posts found in this category yet.</p>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-10">
          {currentPage > 1 && (
            <Link
              href={`/blog?page=${currentPage - 1}${activeCategory ? `&category=${activeCategory}` : ''}`}
              className="text-sm text-whiskey hover:text-tavern-red"
            >
              &larr; Previous
            </Link>
          )}
          <span className="text-sm text-ink-muted">
            Page {currentPage} of {totalPages}
          </span>
          {currentPage < totalPages && (
            <Link
              href={`/blog?page=${currentPage + 1}${activeCategory ? `&category=${activeCategory}` : ''}`}
              className="text-sm text-whiskey hover:text-tavern-red"
            >
              Next &rarr;
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
