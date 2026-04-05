import Link from 'next/link';
import { format } from 'date-fns';
import { PostMeta } from '@/lib/posts';
import { CATEGORIES } from '@/lib/constants';

export default function PostCard({ post }: { post: PostMeta }) {
  const category = CATEGORIES[post.category];

  return (
    <article className="bg-white rounded-lg shadow-sm border border-cream-dark hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-3">
          <span className={`text-xs px-2 py-0.5 rounded-full ${category?.color || 'bg-ink text-cream'}`}>
            {category?.label || post.category}
          </span>
          <time className="text-xs text-ink-muted" dateTime={post.date}>
            {format(new Date(post.date), 'MMM d, yyyy')}
          </time>
          <span className="text-xs text-ink-muted">{post.readingTime} min read</span>
        </div>

        <Link href={`/blog/${post.slug}`} className="group">
          <h3 className="font-heading text-xl font-bold text-ink group-hover:text-whiskey transition-colors mb-2">
            {post.title}
          </h3>
        </Link>

        <p className="text-sm text-ink-light leading-relaxed line-clamp-3">
          {post.excerpt}
        </p>

        <Link
          href={`/blog/${post.slug}`}
          className="inline-block mt-4 text-sm text-whiskey hover:text-tavern-red font-medium transition-colors"
        >
          Read more &rarr;
        </Link>
      </div>
    </article>
  );
}
