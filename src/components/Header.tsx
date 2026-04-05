'use client';

import Link from 'next/link';
import { useState } from 'react';
import { TAVERN_NAME, TAVERN_WEBSITE } from '@/lib/constants';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-ink text-cream">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
          <div>
            <h1 className="font-heading text-xl font-bold text-gold tracking-wide">
              {TAVERN_NAME}
            </h1>
            <p className="text-xs text-ink-muted tracking-widest uppercase">
              Est. 1829 &middot; Blog
            </p>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/" className="text-cream/80 hover:text-gold transition-colors">
            Home
          </Link>
          <Link href="/blog" className="text-cream/80 hover:text-gold transition-colors">
            All Posts
          </Link>
          <Link href="/about" className="text-cream/80 hover:text-gold transition-colors">
            About
          </Link>
          <a
            href={TAVERN_WEBSITE}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-whiskey text-cream px-3 py-1.5 rounded hover:bg-whiskey-light transition-colors"
          >
            Visit Neir&apos;s
          </a>
        </nav>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-cream p-2"
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="md:hidden border-t border-ink-light px-4 py-3 flex flex-col gap-3 text-sm">
          <Link href="/" onClick={() => setMenuOpen(false)} className="text-cream/80 hover:text-gold">
            Home
          </Link>
          <Link href="/blog" onClick={() => setMenuOpen(false)} className="text-cream/80 hover:text-gold">
            All Posts
          </Link>
          <Link href="/about" onClick={() => setMenuOpen(false)} className="text-cream/80 hover:text-gold">
            About
          </Link>
          <a href={TAVERN_WEBSITE} target="_blank" rel="noopener noreferrer" className="text-gold hover:text-gold-light">
            Visit Neir&apos;s &rarr;
          </a>
        </nav>
      )}
    </header>
  );
}
