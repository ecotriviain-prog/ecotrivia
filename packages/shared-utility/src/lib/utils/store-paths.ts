/**
 * Addresses of store pages that search engines index, in one place for the app, the pre-rendered
 * pages and the sitemap.
 */
export const productPath = (slug: string): string => `/products/${slug}`;
/** A category's own page. (Before Dec 2026 categories were /shop?category=<slug>: those addresses redirect here.) */
export const categoryPath = (slug: string): string => `${COLLECTIONS_PATH}/${encodeURIComponent(slug)}`;
export const COLLECTIONS_PATH = '/collections';
/** Plant care guides: the list, and one guide. */
export const GUIDES_PATH = '/guides';
export const guidePath = (slug: string): string => `${GUIDES_PATH}/${encodeURIComponent(slug)}`;
