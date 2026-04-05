import Link from 'next/link';
import { getAllPosts } from '@/lib/posts';
import PostCard from '@/components/PostCard';
import { TAVERN_FOUNDED } from '@/lib/constants';

export default function HomePage() {
  const posts = getAllPosts().slice(0, 6);
  const yearsOld = new Date().getFullYear() - TAVERN_FOUNDED;

  return (
    <div>
      {/* Hero */}
      <section className="bg-ink text-cream py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-gold text-sm tracking-[0.3em] uppercase mb-4">
            Est. 1829 &middot; Woodhaven, Queens
          </p>
          <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
            Stories from NYC&apos;s <br className="hidden md:block" />
            <span className="text-gold">Oldest Bar</span>
          </h1>
          <p className="text-cream/70 text-lg max-w-xl mx-auto mb-8">
            {yearsOld} years of history, community, and culture.
            From the days of horse-drawn carriages to the streets of modern Queens.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/blog"
              className="bg-whiskey text-cream px-6 py-3 rounded hover:bg-whiskey-light transition-colors font-medium"
            >
              Read the Blog
            </Link>
            <Link
              href="/about"
              className="border border-cream/30 text-cream px-6 py-3 rounded hover:border-gold hover:text-gold transition-colors"
            >
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Posts */}
      <section className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-2xl font-bold text-ink">Latest Posts</h2>
          <Link href="/blog" className="text-sm text-whiskey hover:text-tavern-red transition-colors">
            View all &rarr;
          </Link>
        </div>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-ink-muted">
            <p className="text-lg mb-2">First posts coming soon.</p>
            <p className="text-sm">Check back for stories from behind the oldest bar in New York City.</p>
          </div>
        )}
      </section>

      {/* Motto banner */}
      <section className="bg-whiskey text-cream py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="font-heading text-2xl md:text-3xl italic">
            &ldquo;Community Conquers All&rdquo;
          </p>
          <p className="text-cream/70 text-sm mt-3">
            &mdash; Loycent Gordon, Owner
          </p>
        </div>
      </section>
    </div>
  );
}
