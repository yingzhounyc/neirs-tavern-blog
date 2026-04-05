'use client';

import { SITE_URL } from '@/lib/constants';

export default function ShareButtons({ slug, title }: { slug: string; title: string }) {
  const url = `${SITE_URL}/blog/${slug}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex items-center gap-3 mt-8 pt-6 border-t border-cream-dark">
      <span className="text-sm text-ink-muted">Share:</span>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-ink-muted hover:text-whiskey transition-colors text-sm"
      >
        X/Twitter
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-ink-muted hover:text-whiskey transition-colors text-sm"
      >
        Facebook
      </a>
      <button
        onClick={() => navigator.clipboard.writeText(url)}
        className="text-ink-muted hover:text-whiskey transition-colors text-sm cursor-pointer"
      >
        Copy Link
      </button>
    </div>
  );
}
