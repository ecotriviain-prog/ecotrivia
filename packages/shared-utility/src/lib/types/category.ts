import type { MediaAsset, MediaVariant } from './media';
import type { ProductFaq, ProductType } from './product-type';

/** Deepest category level: category → subcategory → sub-subcategory (e.g. Plant Care › Garden Decor › Pebbles). */
export const CATEGORY_MAX_DEPTH = 3;

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** Emoji or icon key used by the UI until real artwork is added. */
  icon: string;
  /** Set for a subcategory (its direct parent). */
  parentId?: string;
  parentSlug?: string;
  /** Number of products, including those in its subcategories. */
  productCount?: number;
  /** Square photo for its round shortcut: the admin's own, or else one of its products' photos. Smallest first. */
  image?: MediaVariant[];
}

/** Longest "about" text for a category (a few short paragraphs). */
export const CATEGORY_ABOUT_MAX_LENGTH = 3000;
/** Most questions on a category page. */
export const CATEGORY_FAQ_MAX = 8;
/** Longest search phrase for a category, e.g. "Ceramic Pots for Plants". */
export const CATEGORY_SEARCH_PHRASE_MAX = 60;

/** Text under a collection's products: about the category, then common questions. */
export interface CategoryContent {
  slug: string;
  name: string;
  /** Paragraphs split by a blank line; "" = none. */
  about: string;
  faqs: ProductFaq[];
  /** What people search for to find it (its Google title); "" = none. */
  searchPhrase: string;
}

/** A category as the admin sees it (hidden ones included). */
export interface AdminCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  /** Products directly in this category (not its subcategories). */
  productCount: number;
  childCount: number;
  /** Its own product type; null = same as its parent (or chosen per product at the top). */
  productType: ProductType | null;
  /** The admin's own photo (media kind "tile"); without one the store uses a product photo. */
  image: MediaAsset | null;
  about: string;
  faqs: ProductFaq[];
  /** What people search for to find its products, e.g. "Ceramic Pots for Plants"; "" = none. */
  searchPhrase: string;
}

export interface CategoryInput {
  name: string;
  /** Optional on create: made from the name. */
  slug?: string;
  description: string;
  icon: string;
  parentId?: string | null;
  isActive?: boolean;
  /** null = same as the parent category. */
  productType?: ProductType | null;
  /** An uploaded "tile" image; null removes the category's own photo. */
  imageId?: string | null;
  /** Text under its products on the collection page; "" = none. */
  about?: string;
  faqs?: ProductFaq[];
  /** Its collection's Google title and its products' search words; "" = none. */
  searchPhrase?: string;
}
