'use client';

import { useEffect, useRef } from 'react';
import { usePlausible } from 'next-plausible';

export default function ReadTracker({ slug }: { slug: string }) {
  const plausible = usePlausible();
  const tracked = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      if (tracked.current) return;

      const article = document.querySelector('article');
      if (!article) return;

      const rect = article.getBoundingClientRect();
      const articleBottom = rect.bottom;
      const viewportHeight = window.innerHeight;

      // Fire when user has scrolled past 80% of the article
      if (articleBottom < viewportHeight * 1.2) {
        tracked.current = true;
        plausible('Article Read Complete', { props: { slug } });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [slug, plausible]);

  return null;
}
