import { PRODUCT_SLUGS_MAX } from '@ecotrivia/shared-utility';

const KEY = 'ecotrivia:recently-viewed';

/** Slugs of products this browser opened, newest first (kept only on this device). */
export function recentlyViewed(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string' && /^[a-z0-9-]{1,120}$/.test(x)).slice(0, PRODUCT_SLUGS_MAX) : [];
  } catch {
    return [];
  }
}

/** Puts this product first in the list. */
export function rememberViewed(slug: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([slug, ...recentlyViewed().filter((s) => s !== slug)].slice(0, PRODUCT_SLUGS_MAX)));
  } catch {
    // Private mode or storage full: the row just stays empty.
  }
}
