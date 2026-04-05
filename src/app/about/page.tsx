import type { Metadata } from 'next';
import Link from 'next/link';
import { TAVERN_NAME, TAVERN_ADDRESS, TAVERN_PHONE, TAVERN_WEBSITE, SITE_URL } from '@/lib/constants';

export const metadata: Metadata = {
  title: `About ${TAVERN_NAME}`,
  description: `Learn about ${TAVERN_NAME}, NYC's oldest continuously operating bar, founded in 1829 in Woodhaven, Queens.`,
};

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: TAVERN_NAME,
    description: "NYC's oldest continuously operating bar, founded in 1829.",
    address: {
      '@type': 'PostalAddress',
      streetAddress: '87-48 78th Street',
      addressLocality: 'Woodhaven',
      addressRegion: 'NY',
      postalCode: '11421',
      addressCountry: 'US',
    },
    telephone: TAVERN_PHONE,
    url: TAVERN_WEBSITE,
    foundingDate: '1829',
    openingHours: ['Mo-Th 14:00-23:00', 'Fr-Su 12:00-23:00'],
    geo: { '@type': 'GeoCoordinates', latitude: 40.6875, longitude: -73.8565 },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="font-heading text-4xl font-bold text-ink mb-2">
          About {TAVERN_NAME}
        </h1>
        <p className="text-ink-muted mb-8">NYC&apos;s oldest bar, since 1829</p>

        <div className="prose prose-lg max-w-none">
          <h2>A Living Piece of New York History</h2>
          <p>
            Neir&apos;s Tavern has stood at the corner of 78th Street in Woodhaven, Queens
            since 1829 &mdash; making it the oldest continuously operating bar in New York City
            and one of the oldest in the entire United States. What started as the Blue Pump Room,
            serving visitors to the nearby Union Course racetrack, has evolved through nearly
            two centuries into a beloved neighborhood institution.
          </p>

          <h2>Through the Ages</h2>
          <p>
            Over the decades, the tavern has worn many names: the Blue Pump Room, the Old Abbey,
            Union Course Tavern, and Neir&apos;s Social Hall. The Neir family took ownership in 1898
            and ran it until 1967. During Prohibition, it persisted as a speakeasy. Its mahogany bar,
            installed during the presidency of Ulysses S. Grant, still serves drinks today.
          </p>

          <h2>On the Silver Screen</h2>
          <p>
            Film lovers know Neir&apos;s as a key location in Martin Scorsese&apos;s 1990 masterpiece
            <em> Goodfellas</em>, where approximately 14% of the movie was filmed. The bar was also
            featured in <em>Tower Heist</em> (2011) and Anthony Bourdain&apos;s <em>Parts Unknown</em>
            on CNN.
          </p>

          <h2>Community Conquers All</h2>
          <p>
            In 2009, FDNY Lieutenant Loycent Gordon rescued the tavern from closure, renovating
            the space and reopening it with a vision centered on community. His motto &mdash;
            &ldquo;Community Conquers All&rdquo; &mdash; guides everything from the weekly trivia
            nights to the annual block party celebrating the tavern&apos;s journey to its bicentennial in 2029.
          </p>
          <p>
            In January 2020, when rising rents threatened to close the doors forever, the community
            rallied. Media coverage caught the attention of city officials, and a $90,000 grant
            helped keep Neir&apos;s alive with just three days to spare.
          </p>

          <h2>Recognition</h2>
          <p>
            In October 2024, Neir&apos;s received the Queensmark Award from the Queens Historical Society
            and was featured on the Monopoly: Queens Edition board game &mdash; cementing its place
            as one of the borough&apos;s defining landmarks.
          </p>

          <h2>Visit</h2>
          <p>
            <strong>Address:</strong> {TAVERN_ADDRESS}<br />
            <strong>Phone:</strong> {TAVERN_PHONE}<br />
            <strong>Hours:</strong> Mon&ndash;Thu 2pm&ndash;11pm, Fri&ndash;Sun 12pm&ndash;11pm<br />
            <strong>Website:</strong>{' '}
            <a href={TAVERN_WEBSITE} target="_blank" rel="noopener noreferrer">
              neirstavern.com
            </a>
          </p>
        </div>

        <div className="mt-10">
          <Link
            href="/blog"
            className="inline-block bg-whiskey text-cream px-5 py-2.5 rounded hover:bg-whiskey-light transition-colors font-medium"
          >
            Read Our Stories &rarr;
          </Link>
        </div>
      </div>
    </>
  );
}
