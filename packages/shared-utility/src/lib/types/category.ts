import type { ProductType } from './product-type';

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
}
