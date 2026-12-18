import { formatPrice } from './format-price';
import { categoryPath, guidePath, GUIDES_PATH, productPath } from './store-paths';

/**
 * Each storefront page's title, description and robots rule: what search results show.
 * One source for both the server (pre-rendered HTML) and the app (document.title as shoppers move
 * around), so the two always agree.
 */
export interface PageMeta {
  title: string;
  /** About 155 characters at most: what Google shows under the title. */
  description?: string;
  /** e.g. "noindex, nofollow"; absent = indexable. */
  robots?: string;
  /**
   * The page's one true address (a site path): copies of it (sort, filters, ?variant=, tracking
   * parameters) point search engines here. Absent on pages kept out of results.
   */
  canonical?: string;
}

export const SITE_NAME = 'EcoTrivia';
const withSite = (title: string) => `${title} | ${SITE_NAME}`;

const NOINDEX = 'noindex, nofollow';
/** Not in results, but its links are still followed (search results, missing pages). */
const NOINDEX_FOLLOW = 'noindex, follow';

/** Whitespace collapsed, cut at a word boundary to `max` characters (with …). */
export function metaSummary(text: string, max = 155): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–-]+$/, '')}…`;
}

export const HOME_META: PageMeta = {
  canonical: '/',
  title: `${SITE_NAME} | Buy Plants Online – Indoor Plants, Pots, Seeds & Garden Supplies`,
  description:
    'Buy healthy indoor and outdoor plants, planters and pots, seeds, plant care and gardening tools online at EcoTrivia. Delivered to your door, with care guides for every plant.',
};

/**
 * The home page's H1: the main search words, in plain text (the banners' words are part of the
 * pictures). Hidden on screen while banners show; the server's page copy uses it too.
 */
export const HOME_HEADING = 'Buy plants online: indoor plants, pots, seeds & garden supplies';

/** Pages whose content lives in the storefront code, by path. `heading` is the page's own H1. */
const FIXED_PAGES: Record<string, PageMeta & { heading: string }> = {
  '/privacy-policy': {
    title: withSite('Privacy Policy'),
    heading: 'Privacy policy',
    description: 'How EcoTrivia (Chlorophyll Agritech Pvt Ltd) collects, uses and protects your personal information when you shop with us.',
  },
  '/terms': {
    title: withSite('Terms of Service'),
    heading: 'Terms of service',
    description: 'The terms for buying plants, pots, seeds and garden supplies from EcoTrivia: orders, payments, delivery, cancellations and returns.',
  },
  '/photo-credits': {
    title: withSite('Photo Credits'),
    heading: 'Photo credits',
    description: 'Authors and licences of the freely licensed photos used on the EcoTrivia store.',
  },
  '/garden-services': {
    title: withSite('Garden Services – Garden Setup, Landscaping & Maintenance'),
    heading: 'Garden services',
    description: 'Garden setup, balcony and terrace gardens, landscaping and plant maintenance by the EcoTrivia team. Tell us what you need and get a quote.',
  },
  '/virtual-store': {
    title: withSite('Virtual Store – Walk Through Our 3D Greenhouse'),
    heading: 'EcoTrivia virtual store',
    description: 'Walk through the EcoTrivia greenhouse in 3D, look at plants on their tables and add them to your cart.',
  },
};

/** Pages whose content lives in the storefront code, by path; each is its own canonical address. */
export const FIXED_PAGE_META: Record<string, PageMeta & { heading: string }> = Object.fromEntries(
  Object.entries(FIXED_PAGES).map(([path, meta]) => [path, { ...meta, canonical: path }]),
);

/** A page with nothing on it yet (e.g. Garden services before the admin fills it): not in results. */
export const COMING_SOON_ROBOTS = NOINDEX_FOLLOW;

export const NOT_FOUND_META: PageMeta = { title: withSite('Page not found'), robots: NOINDEX_FOLLOW };

/** Pages that belong to one shopper (or the admin): never in search results. */
const PRIVATE_PAGE = /^\/(cart|checkout|orders|login|register|sso-callback|account|admin)(\/|$)/;
export const isPrivatePage = (path: string): boolean => PRIVATE_PAGE.test(path);

const PRIVATE_TITLES: [RegExp, string][] = [
  [/^\/cart/, 'Your cart'],
  [/^\/checkout/, 'Checkout'],
  [/^\/orders\/[^/]+\/success/, 'Order placed'],
  [/^\/account\/orders/, 'My orders'],
  [/^\/account\/wishlist/, 'My wishlist'],
  [/^\/account\/addresses/, 'My addresses'],
  [/^\/account\/settings/, 'Account settings'],
  [/^\/account/, 'My account'],
  [/^\/login/, 'Log in'],
  [/^\/register/, 'Create an account'],
  [/^\/admin/, 'Admin'],
];

/** Title and noindex for a private page (see isPrivatePage). */
export function privatePageMeta(path: string): PageMeta {
  const name = PRIVATE_TITLES.find(([re]) => re.test(path))?.[1];
  return { title: name ? withSite(name) : SITE_NAME, robots: NOINDEX };
}

/** "from ₹499" for a product with dearer options, else "at ₹499". */
const priceWords = (p: { price: number; maxPrice: number }) => `${p.maxPrice > p.price ? 'from' : 'at'} ${formatPrice(p.price)}`;

/** What productMeta and the shopping feed need to name a product for search. */
export interface ProductSearchWords {
  name: string;
  /** Hand-written title (wins over the rest). */
  searchTitle?: string;
  /** Its category's search words, e.g. "Ceramic Pots for Plants". */
  searchPhrase?: string;
}

const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** The category's search words, unless the name already says them ("Flower Seeds Combo" + "Flower Seeds"). */
function extraPhrase(p: ProductSearchWords): string | undefined {
  const phrase = p.searchPhrase?.trim();
  return phrase && !` ${squash(p.name)} `.includes(` ${squash(phrase)} `) ? phrase : undefined;
}

/**
 * A product's name as search engines and shopping listings should read it: the hand-written title,
 * else the name and its category's search words ("Star Ceramic Pot – Ceramic Pots for Plants").
 */
export function productSearchName(p: ProductSearchWords): string {
  const own = p.searchTitle?.trim();
  if (own) return own;
  const phrase = extraPhrase(p);
  return phrase ? `${p.name} – ${phrase}` : p.name;
}

export function productMeta(
  p: ProductSearchWords & { slug: string; price: number; maxPrice: number; tagline?: string; description: string },
): PageMeta {
  const intro = p.tagline ? `${p.tagline}. ${p.description}` : p.description;
  const own = p.searchTitle?.trim();
  const phrase = extraPhrase(p);
  const title = own
    ? `${own} – ${p.maxPrice > p.price ? 'from ' : ''}${formatPrice(p.price)}`
    : phrase ? `${p.name} – ${phrase} ${priceWords(p)}` : `${p.name} – Buy Online ${priceWords(p)}`;
  return {
    title: withSite(title),
    canonical: productPath(p.slug),
    description: metaSummary(`${p.name}: ${intro}`),
  };
}

/** The guides list. Kept out of results while no guide is published (an empty page). */
export function guidesMeta(count: number): PageMeta {
  return {
    title: withSite('Plant Care Guides – How to Grow and Care for Plants'),
    description: 'Simple, practical plant care guides from EcoTrivia: watering, light, repotting, pests and growing from seed, written for Indian homes and balconies.',
    ...(count ? { canonical: GUIDES_PATH } : { robots: COMING_SOON_ROBOTS }),
  };
}

/** One guide's page: its own title, and its summary as the description. */
export function guideMeta(g: { slug: string; title: string; summary: string }): PageMeta {
  return { title: withSite(g.title), description: metaSummary(g.summary), canonical: guidePath(g.slug) };
}

/** What a collection is: one category, the sale, a search or everything. */
export interface CollectionInfo {
  /** searchPhrase: what people search for to find it, used as its title (else its name). */
  category?: { slug: string; name: string; description?: string; searchPhrase?: string };
  search?: string;
  sale?: boolean;
  /** 1 = first page (not shown in the title). */
  page?: number;
}

/** The collection's H1, as the shop page shows it. */
export function collectionHeading(c: CollectionInfo): string {
  if (c.search) return `Search: “${c.search}”`;
  if (c.category) return c.category.name;
  return c.sale ? 'Clearance Sale' : 'All products';
}

export function collectionMeta(c: CollectionInfo): PageMeta {
  let meta: PageMeta;
  if (c.search) {
    meta = {
      title: withSite(`Search results for “${c.search}”`),
      description: `Products matching “${c.search}” at EcoTrivia.`,
      robots: NOINDEX_FOLLOW,
    };
  } else if (c.category) {
    const { name, description, searchPhrase } = c.category;
    meta = {
      title: `${searchPhrase?.trim() || name} | Shop Online at ${SITE_NAME}`,
      description: metaSummary(description?.trim() || `Buy ${name.toLowerCase()} online at EcoTrivia. Healthy plants and quality garden supplies, delivered to your door.`),
    };
  } else if (c.sale) {
    meta = {
      title: withSite('Clearance Sale – Plants, Pots & Garden Supplies at Discounted Prices'),
      description: 'Plants, planters, seeds and gardening supplies on sale at EcoTrivia. Limited-time discounts.',
    };
  } else {
    meta = {
      title: withSite('Shop All Plants, Pots, Seeds & Gardening Supplies'),
      description: 'Browse every product at EcoTrivia: indoor and outdoor plants, planters, seeds, plant care and gardening tools.',
    };
  }
  // Each page of a list is its own page (Google indexes page 2 for its products); sort and filters aren't.
  const pageQuery = c.page && c.page > 1 ? `page=${c.page}` : '';
  if (!c.search) {
    meta.canonical = c.category
      ? categoryPath(c.category.slug) + (pageQuery ? `?${pageQuery}` : '')
      : c.sale ? `/shop?sale=1${pageQuery ? `&${pageQuery}` : ''}` : `/shop${pageQuery ? `?${pageQuery}` : ''}`;
  }
  if (c.page && c.page > 1) {
    const at = meta.title.lastIndexOf(' | ');
    meta.title = `${meta.title.slice(0, at)} – Page ${c.page}${meta.title.slice(at)}`;
  }
  return meta;
}
