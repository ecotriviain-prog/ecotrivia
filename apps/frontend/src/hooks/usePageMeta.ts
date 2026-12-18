import { useEffect } from 'react';
import type { PageMeta } from '@ecotrivia/shared-utility';

/** The <meta name="…"> tag in <head>, created when missing. */
function metaTag(name: string): HTMLMetaElement {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.name = name;
    document.head.appendChild(tag);
  }
  return tag;
}

/**
 * Sets the page's title, description and robots rule as shoppers move around the store, matching
 * what the server sends for the same address (both use the wording in shared-utility's page-meta).
 * Pass undefined while the page's data is still loading: the previous values stay until then.
 */
export function usePageMeta(meta: PageMeta | undefined) {
  const { title, description, robots, canonical } = meta ?? {};
  useEffect(() => {
    if (!title) return;
    document.title = title;
    if (description) metaTag('description').content = description;
    if (robots) metaTag('robots').content = robots;
    else document.head.querySelector('meta[name="robots"]')?.remove();
    // Same rule as the server: a page kept out of results names no canonical address.
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical && !robots?.includes('noindex')) {
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = window.location.origin + canonical;
    } else {
      link?.remove();
    }
  }, [title, description, robots, canonical]);
}
