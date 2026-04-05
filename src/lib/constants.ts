export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.neirstavern.com';
export const SITE_NAME = "Neir's Tavern Blog";
export const SITE_DESCRIPTION = "Stories, history, and culture from NYC's oldest bar — est. 1829 in Woodhaven, Queens.";
export const TAVERN_NAME = "Neir's Tavern";
export const TAVERN_ADDRESS = "87-48 78th Street, Woodhaven, Queens, NY 11421";
export const TAVERN_PHONE = "(718) 296-0600";
export const TAVERN_WEBSITE = "https://neirstavern.com";
export const TAVERN_FOUNDED = 1829;

export const CATEGORIES = {
  'tavern-history': { label: 'Tavern History', color: 'bg-whiskey text-cream' },
  'queens-culture': { label: 'Queens Culture', color: 'bg-gold text-ink' },
  'bar-trends': { label: 'Bar Trends', color: 'bg-tavern-red text-cream' },
  'community': { label: 'Community', color: 'bg-whiskey-light text-cream' },
  'events': { label: 'Events', color: 'bg-gold-dark text-cream' },
  'behind-the-bar': { label: 'Behind the Bar', color: 'bg-ink text-cream' },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
