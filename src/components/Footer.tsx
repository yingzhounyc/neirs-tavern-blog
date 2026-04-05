import Link from 'next/link';
import { TAVERN_NAME, TAVERN_ADDRESS, TAVERN_PHONE, TAVERN_WEBSITE, SITE_URL } from '@/lib/constants';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-cream/70 mt-auto">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-heading text-lg text-gold mb-3">{TAVERN_NAME}</h3>
            <p className="text-sm leading-relaxed">
              NYC&apos;s oldest bar. Serving Woodhaven, Queens since 1829.
              Community Conquers All.
            </p>
          </div>

          <div>
            <h4 className="font-heading text-sm text-gold mb-3 uppercase tracking-wider">Visit Us</h4>
            <address className="text-sm not-italic leading-relaxed">
              <p>{TAVERN_ADDRESS}</p>
              <p className="mt-1">{TAVERN_PHONE}</p>
              <a href={TAVERN_WEBSITE} target="_blank" rel="noopener noreferrer" className="text-gold hover:text-gold-light mt-1 inline-block">
                neirstavern.com
              </a>
            </address>
          </div>

          <div>
            <h4 className="font-heading text-sm text-gold mb-3 uppercase tracking-wider">Blog</h4>
            <nav className="flex flex-col gap-2 text-sm">
              <Link href="/blog" className="hover:text-gold transition-colors">All Posts</Link>
              <Link href="/about" className="hover:text-gold transition-colors">About</Link>
              <Link href={`${SITE_URL}/feed.xml`} className="hover:text-gold transition-colors">RSS Feed</Link>
            </nav>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-cream/10 text-center text-xs text-cream/40">
          &copy; {year} {TAVERN_NAME}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
