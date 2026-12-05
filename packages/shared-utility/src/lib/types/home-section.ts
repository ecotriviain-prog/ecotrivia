import type { MediaAsset, MediaKind, MediaVariant } from './media';
import { PRODUCT_TYPES, type ProductType } from './product-type';

/**
 * Home-page sections below the hero, built and ordered in /admin/home-sections.
 * Every section is written by the admin (or, for product rows, filled from the catalogue),
 * so the store never shows a claim, review or address the shop hasn't entered itself.
 * Shared by the API (authoritative), the admin form and the store.
 */

export type HomeSectionKind =
  | 'PRODUCTS'
  | 'BANNERS'
  | 'CARDS'
  | 'SPLIT'
  | 'COMPARISON'
  | 'STORES'
  | 'LOGOS'
  | 'REVIEWS'
  | 'ARTICLES'
  | 'HELP'
  | 'FAQ'
  | 'STEPS'
  | 'CALLBACK';

export const HOME_SECTION_KINDS: HomeSectionKind[] = [
  'PRODUCTS', 'BANNERS', 'CARDS', 'SPLIT', 'COMPARISON', 'STORES', 'LOGOS', 'REVIEWS', 'ARTICLES', 'HELP', 'FAQ', 'STEPS', 'CALLBACK',
];

/** Background of the band: page colour, soft grey-green, brand green (light text) or warm accent. */
/** Where a section shows: the home page, every product page of one type (below the details),
 *  CORPORATE = every product sold by quote request (bulk pricing), in place of its type's sections,
 *  GIFTING = the Gifting collection page (below its products), SERVICES = the Garden Services page. */
export type HomeSectionPage = 'HOME' | ProductType | 'CORPORATE' | 'GIFTING' | 'SERVICES';
export const HOME_SECTION_PAGES: HomeSectionPage[] = ['HOME', ...PRODUCT_TYPES, 'CORPORATE', 'GIFTING', 'SERVICES'];
const PAGE_LABEL: Record<HomeSectionPage, string> = {
  HOME: 'Home page', PLANT: 'Plant pages', SEED: 'Seed pages', POT: 'Pot pages', CARE: 'Soil & care pages',
  TOOL: 'Tool pages', DECOR: 'Decor pages', BUNDLE: 'Bundle pages', CORPORATE: 'Corporate gift pages',
  GIFTING: 'Gifting page', SERVICES: 'Garden Services page',
};
/** Collection pages (by category slug) that show their own sections below the products. */
export const COLLECTION_SECTION_PAGES: Partial<Record<string, HomeSectionPage>> = { gifting: 'GIFTING' };
export const homeSectionPageLabel = (page: HomeSectionPage) => PAGE_LABEL[page];

export type HomeSectionTone = 'PLAIN' | 'SOFT' | 'BRAND' | 'ACCENT';
export const HOME_SECTION_TONES: HomeSectionTone[] = ['PLAIN', 'SOFT', 'BRAND', 'ACCENT'];
export const HOME_SECTION_TONE_LABEL: Record<HomeSectionTone, string> = {
  PLAIN: 'Page colour',
  SOFT: 'Soft green-grey',
  BRAND: 'Brand green',
  ACCENT: 'Warm accent',
};

/** Which products a product row shows. */
export type HomeProductSource = 'FEATURED' | 'NEWEST' | 'SALE' | 'CATEGORY';
export const HOME_PRODUCT_SOURCES: HomeProductSource[] = ['FEATURED', 'NEWEST', 'SALE', 'CATEGORY'];
export const HOME_PRODUCT_SOURCE_LABEL: Record<HomeProductSource, string> = {
  FEATURED: 'Featured products',
  NEWEST: 'Newest products',
  SALE: 'Products on sale',
  CATEGORY: 'One category',
};

/** Banner rows: one wide banner (computer + phone image) or 2–3 tiles side by side. */
export type HomeBannerLayout = 'WIDE' | 'TILES';

export type ComparisonMark = 'YES' | 'NO' | 'SOME';
export const COMPARISON_MARK_LABEL: Record<ComparisonMark, string> = { YES: 'Yes', NO: 'No', SOME: 'Sometimes' };

export interface ComparisonCell {
  mark: ComparisonMark;
  /** Short words under the mark, e.g. "Pre-mixed soil". */
  note?: string;
}

/** Settings that only some kinds use. */
export interface HomeSectionConfig {
  /** PRODUCTS */
  source?: HomeProductSource;
  categoryId?: string;
  limit?: number;
  /** BANNERS */
  layout?: HomeBannerLayout;
  /** SPLIT */
  imageSide?: 'LEFT' | 'RIGHT';
  /** COMPARISON: column headings; the first is this store. */
  columns?: string[];
  /** SPLIT, HELP: the button (CALLBACK: only its words). */
  buttonLabel?: string;
  buttonUrl?: string;
  /** CALLBACK: the choices its form offers. */
  cities?: string[];
  services?: string[];
}

/** Fields an item can have; each kind uses some of them (see HOME_SECTION_SPECS). */
export interface HomeSectionItemFields {
  title?: string;
  text?: string;
  linkUrl?: string;
  linkLabel?: string;
  /** STORES */
  city?: string;
  /** REVIEWS: 1–5 stars. */
  rating?: number;
  /** COMPARISON: one cell per column. */
  cells?: ComparisonCell[];
}

export interface HomeSectionItem extends HomeSectionItemFields {
  id: string;
  image?: MediaVariant[];
  /** Wide banners only: the tall image for phones. */
  mobileImage?: MediaVariant[];
}

/** A section as the store shows it. */
export interface HomeSection {
  id: string;
  kind: HomeSectionKind;
  title?: string;
  subtitle?: string;
  tone: HomeSectionTone;
  config: HomeSectionConfig;
  /** PRODUCTS from one category: where its products live. */
  categorySlug?: string;
  items: HomeSectionItem[];
}

export interface AdminHomeSectionItem extends HomeSectionItemFields {
  id: string;
  image?: MediaAsset;
  mobileImage?: MediaAsset;
}

export interface AdminHomeSection {
  id: string;
  kind: HomeSectionKind;
  page: HomeSectionPage;
  title?: string;
  subtitle?: string;
  tone: HomeSectionTone;
  config: HomeSectionConfig;
  items: AdminHomeSectionItem[];
  isActive: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface HomeSectionItemInput extends HomeSectionItemFields {
  imageId?: string | null;
  mobileImageId?: string | null;
}

export interface HomeSectionInput {
  kind: HomeSectionKind;
  /** Set when the section is made; kept on later saves. */
  page: HomeSectionPage;
  title: string | null;
  subtitle: string | null;
  tone: HomeSectionTone;
  isActive: boolean;
  config: HomeSectionConfig;
  items: HomeSectionItemInput[];
}

export const HOME_SECTION_LIMITS = {
  titleMax: 80,
  subtitleMax: 200,
  itemTitleMax: 80,
  itemTextMax: 400,
  linkMax: 500,
  linkLabelMax: 30,
  cityMax: 40,
  columnMax: 30,
  noteMax: 60,
  productsMin: 4,
  productsMax: 12,
  columnsMin: 2,
  columnsMax: 4,
  choiceMax: 40,
  citiesMax: 20,
  servicesMax: 10,
} as const;

type ItemField = keyof HomeSectionItemFields | 'image';

export interface HomeSectionSpec {
  label: string;
  /** One line for the admin's "Add section" list. */
  description: string;
  /** Item editor: what each item is called and which fields it has. */
  itemLabel?: string;
  itemFields: ItemField[];
  /** Fields an item must fill in. */
  itemRequired: ItemField[];
  minItems: number;
  maxItems: number;
  /** The image shape each item uses (BANNERS depends on the layout: see homeItemImageKind). */
  imageKind?: MediaKind;
  titleRequired: boolean;
  defaultTone: HomeSectionTone;
}

export const HOME_SECTION_SPECS: Record<HomeSectionKind, HomeSectionSpec> = {
  PRODUCTS: {
    label: 'Product row',
    description: 'A sliding row of products: featured, newest, on sale or from one category.',
    itemFields: [], itemRequired: [], minItems: 0, maxItems: 0, titleRequired: true, defaultTone: 'PLAIN',
  },
  BANNERS: {
    label: 'Banners',
    description: 'One wide clickable banner, or 2–3 banner tiles side by side (offers, combos).',
    itemLabel: 'Banner', itemFields: ['image', 'title', 'linkUrl'], itemRequired: ['image', 'title'],
    minItems: 1, maxItems: 3, titleRequired: false, defaultTone: 'PLAIN',
  },
  CARDS: {
    label: 'Picture cards',
    description: 'Cards with a photo, a heading and a few words (how you grow, pack and deliver).',
    itemLabel: 'Card', itemFields: ['image', 'title', 'text', 'linkUrl', 'linkLabel'], itemRequired: ['image', 'title'],
    minItems: 2, maxItems: 8, imageKind: 'tile', titleRequired: true, defaultTone: 'BRAND',
  },
  SPLIT: {
    label: 'Photo and text',
    description: 'A photo beside a heading, a paragraph and a button (services, your story, corporate gifts).',
    itemLabel: 'Photo', itemFields: ['image', 'title', 'text'], itemRequired: ['image', 'text'],
    minItems: 1, maxItems: 1, imageKind: 'promo', titleRequired: true, defaultTone: 'ACCENT',
  },
  COMPARISON: {
    label: 'Comparison table',
    description: 'How the shop compares with other options, row by row. Only list what you really do.',
    itemLabel: 'Row', itemFields: ['title', 'cells'], itemRequired: ['title', 'cells'],
    minItems: 2, maxItems: 10, titleRequired: true, defaultTone: 'SOFT',
  },
  STORES: {
    label: 'Store finder',
    description: 'Your shops or pick-up points, grouped by city, each with a map link.',
    itemLabel: 'Store', itemFields: ['image', 'title', 'city', 'text', 'linkUrl'], itemRequired: ['title', 'city'],
    minItems: 1, maxItems: 30, imageKind: 'promo', titleRequired: true, defaultTone: 'PLAIN',
  },
  LOGOS: {
    label: 'Logo strip',
    description: 'A scrolling row of logos, e.g. where the shop was featured or brands you stock.',
    itemLabel: 'Logo', itemFields: ['image', 'title', 'linkUrl'], itemRequired: ['image', 'title'],
    minItems: 3, maxItems: 16, imageKind: 'logo', titleRequired: false, defaultTone: 'PLAIN',
  },
  REVIEWS: {
    label: 'Customer reviews',
    description: 'Real reviews from your customers, with their name and city.',
    itemLabel: 'Review', itemFields: ['text', 'title', 'city', 'rating'], itemRequired: ['text', 'title', 'rating'],
    minItems: 2, maxItems: 12, titleRequired: true, defaultTone: 'PLAIN',
  },
  ARTICLES: {
    label: 'Guides and articles',
    description: 'Cards that link to plant-care guides or blog posts.',
    itemLabel: 'Article', itemFields: ['image', 'title', 'text', 'linkUrl'], itemRequired: ['image', 'title', 'linkUrl'],
    minItems: 2, maxItems: 8, imageKind: 'promo', titleRequired: true, defaultTone: 'PLAIN',
  },
  HELP: {
    label: 'Help banner',
    description: 'A big call-out with one button, e.g. "Need plant-care help? Chat with us".',
    itemFields: [], itemRequired: [], minItems: 0, maxItems: 0, titleRequired: true, defaultTone: 'BRAND',
  },
  FAQ: {
    label: 'Questions and answers',
    description: 'Fold-out questions with their answers (gift messages, delivery, how a service works).',
    itemLabel: 'Question', itemFields: ['title', 'text'], itemRequired: ['title', 'text'],
    minItems: 1, maxItems: 12, titleRequired: true, defaultTone: 'PLAIN',
  },
  STEPS: {
    label: 'How it works',
    description: 'Numbered steps, each with a heading, a few words and an optional picture.',
    itemLabel: 'Step', itemFields: ['image', 'title', 'text'], itemRequired: ['title'],
    minItems: 2, maxItems: 6, imageKind: 'tile', titleRequired: true, defaultTone: 'SOFT',
  },
  CALLBACK: {
    label: 'Call-back form',
    description: 'Name, mobile, city and service: requests land in Enquiries. List only cities and services you really offer.',
    itemFields: [], itemRequired: [], minItems: 0, maxItems: 0, titleRequired: true, defaultTone: 'SOFT',
  },
};

/** The image shape an item of this section uses (undefined = no image). */
export function homeItemImageKind(kind: HomeSectionKind, config: HomeSectionConfig): MediaKind | undefined {
  if (kind === 'BANNERS') return config.layout === 'WIDE' ? 'hero-desktop' : 'promo';
  return HOME_SECTION_SPECS[kind].imageKind;
}

const LINK = /^(\/[^\s]*|https:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d][\d\s-]*)$/;
export const isHomeLink = (url: string) => LINK.test(url) && url.length <= HOME_SECTION_LIMITS.linkMax;

const clean = (s: unknown, max: number) => (typeof s === 'string' ? s.trim().replace(/\s+/g, ' ').slice(0, max) : undefined) || undefined;
const cleanText = (s: unknown, max: number) => (typeof s === 'string' ? s.trim().slice(0, max) : undefined) || undefined;

/** Trims every field and drops the ones this kind doesn't use. */
export function cleanHomeSection(input: HomeSectionInput): HomeSectionInput {
  const L = HOME_SECTION_LIMITS;
  const spec = HOME_SECTION_SPECS[input.kind];
  const has = (f: ItemField) => spec.itemFields.includes(f);
  const c = input.config ?? {};
  const config: HomeSectionConfig = {};
  if (input.kind === 'PRODUCTS') {
    config.source = c.source ?? 'FEATURED';
    if (config.source === 'CATEGORY' && c.categoryId) config.categoryId = c.categoryId;
    config.limit = Math.round(c.limit ?? 8);
  }
  if (input.kind === 'BANNERS') config.layout = c.layout === 'WIDE' ? 'WIDE' : 'TILES';
  if (input.kind === 'SPLIT') config.imageSide = c.imageSide === 'RIGHT' ? 'RIGHT' : 'LEFT';
  if (input.kind === 'COMPARISON') config.columns = (c.columns ?? []).map((x) => clean(x, L.columnMax) ?? '');
  if (input.kind === 'SPLIT' || input.kind === 'HELP') {
    const label = clean(c.buttonLabel, L.linkLabelMax);
    const url = clean(c.buttonUrl, L.linkMax);
    if (label) config.buttonLabel = label;
    if (url) config.buttonUrl = url;
  }
  if (input.kind === 'CALLBACK') {
    const list = (xs: unknown) => [...new Set((Array.isArray(xs) ? xs : []).map((x) => clean(x, L.choiceMax)).filter((x): x is string => !!x))];
    config.cities = list(c.cities);
    config.services = list(c.services);
    const label = clean(c.buttonLabel, L.linkLabelMax);
    if (label) config.buttonLabel = label;
  }
  const imageKind = homeItemImageKind(input.kind, config);
  const items = spec.maxItems === 0 ? [] : (input.items ?? []).map((i): HomeSectionItemInput => ({
    ...(has('image') && { imageId: i.imageId || null }),
    ...(input.kind === 'BANNERS' && imageKind === 'hero-desktop' && { mobileImageId: i.mobileImageId || null }),
    ...(has('title') && { title: clean(i.title, L.itemTitleMax) }),
    ...(has('text') && { text: cleanText(i.text, L.itemTextMax) }),
    ...(has('linkUrl') && { linkUrl: clean(i.linkUrl, L.linkMax) }),
    ...(has('linkLabel') && { linkLabel: clean(i.linkLabel, L.linkLabelMax) }),
    ...(has('city') && { city: clean(i.city, L.cityMax) }),
    ...(has('rating') && { rating: i.rating == null ? undefined : Math.round(i.rating) }),
    ...(has('cells') && {
      cells: (i.cells ?? []).map((cell) => ({ mark: cell.mark, ...(clean(cell.note, L.noteMax) && { note: clean(cell.note, L.noteMax) }) })),
    }),
  }));
  return {
    kind: input.kind,
    page: HOME_SECTION_PAGES.includes(input.page) ? input.page : 'HOME',
    title: clean(input.title, L.titleMax) ?? null,
    subtitle: clean(input.subtitle, L.subtitleMax) ?? null,
    tone: HOME_SECTION_TONES.includes(input.tone) ? input.tone : spec.defaultTone,
    isActive: !!input.isActive,
    config,
    items,
  };
}

const FIELD_NAME: Record<ItemField, string> = {
  image: 'a picture', title: 'a heading', text: 'some text', linkUrl: 'a link', linkLabel: 'a button label',
  city: 'a city', rating: 'a star rating', cells: 'a mark for every column',
};

/** Everything wrong with a (cleaned) section, in plain words; [] = fine. */
export function homeSectionProblems(s: HomeSectionInput): string[] {
  const L = HOME_SECTION_LIMITS;
  const spec = HOME_SECTION_SPECS[s.kind];
  if (!spec) return ['Choose a kind of section'];
  const out: string[] = [];
  if (spec.titleRequired && !s.title) out.push('Give the section a heading');
  const n = s.items.length;
  if (spec.maxItems > 0 && (n < spec.minItems || n > spec.maxItems)) {
    const what = (spec.itemLabel ?? 'item').toLowerCase();
    out.push(spec.minItems === spec.maxItems ? `Add exactly ${spec.minItems} ${what}` : `Add ${spec.minItems}–${spec.maxItems} ${what}s (now ${n})`);
  }
  const c = s.config;
  if (s.kind === 'PRODUCTS') {
    if (!c.source || !HOME_PRODUCT_SOURCES.includes(c.source)) out.push('Choose which products to show');
    if (c.source === 'CATEGORY' && !c.categoryId) out.push('Choose the category');
    if (!c.limit || c.limit < L.productsMin || c.limit > L.productsMax) out.push(`Show ${L.productsMin}–${L.productsMax} products`);
  }
  if (s.kind === 'BANNERS' && c.layout === 'WIDE' && n !== 1) out.push('A wide banner row has exactly 1 banner');
  if (s.kind === 'BANNERS' && c.layout === 'TILES' && (n < 2 || n > 3)) out.push('Banner tiles come in rows of 2 or 3');
  if (s.kind === 'COMPARISON') {
    const cols = c.columns ?? [];
    if (cols.length < L.columnsMin || cols.length > L.columnsMax) out.push(`Compare ${L.columnsMin}–${L.columnsMax} columns`);
    if (cols.some((x) => !x)) out.push('Give every column a heading');
  }
  if ((s.kind === 'HELP' || s.kind === 'SPLIT') && !!c.buttonLabel !== !!c.buttonUrl) out.push('A button needs both its words and its link');
  if (s.kind === 'HELP' && !c.buttonLabel) out.push('Add the button (words and link)');
  if (s.kind === 'CALLBACK') {
    const cities = c.cities?.length ?? 0, services = c.services?.length ?? 0;
    if (cities < 1 || cities > L.citiesMax) out.push(`List 1–${L.citiesMax} cities you serve`);
    if (services < 1 || services > L.servicesMax) out.push(`List 1–${L.servicesMax} services`);
  }
  if (c.buttonUrl && !isHomeLink(c.buttonUrl)) out.push('Button link: a path like /shop, an https:// address, mailto: or tel:');

  const cols = c.columns?.length ?? 0;
  s.items.forEach((i, k) => {
    const name = `${spec.itemLabel ?? 'Item'} ${k + 1}`;
    for (const f of spec.itemRequired) {
      const missing = f === 'image' ? !i.imageId : f === 'cells' ? (i.cells?.length ?? 0) !== cols : i[f] == null || i[f] === '';
      if (missing) out.push(`${name}: add ${FIELD_NAME[f]}`);
    }
    if (i.linkUrl && !isHomeLink(i.linkUrl)) out.push(`${name}: the link must be a path like /shop or an https:// address`);
    if (i.linkLabel && !i.linkUrl) out.push(`${name}: a button label needs a link`);
    if (i.rating != null && (i.rating < 1 || i.rating > 5)) out.push(`${name}: stars from 1 to 5`);
    if (i.cells?.some((cell) => !COMPARISON_MARK_LABEL[cell.mark])) out.push(`${name}: choose yes, no or sometimes`);
  });
  return [...new Set(out)];
}
