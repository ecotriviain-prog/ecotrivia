import type { BulkPricing } from './corporate';
import type { RatingSummary } from './review';
import type { MediaAsset, MediaVariant, PhotoCredit } from './media';
import type { ProductOption } from './product-options';
import type { SizeGuide } from './size-guide';
import type { LabelValue, ProductAttributes, ProductFaq, ProductPresentation, ProductType } from './product-type';

/** featured = admin's picks first, then newest; price sorts use each product's lowest variant price. */
export type ProductSort = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc';
export const PRODUCT_SORTS: ProductSort[] = ['featured', 'newest', 'price-asc', 'price-desc', 'name-asc', 'name-desc'];
export const PRODUCT_SORT_LABEL: Record<ProductSort, string> = {
  featured: 'Featured',
  newest: 'Newest first',
  'price-asc': 'Price, low to high',
  'price-desc': 'Price, high to low',
  'name-asc': 'Alphabetically, A–Z',
  'name-desc': 'Alphabetically, Z–A',
};

/** At most this many detail filters ("light:Low light") in one request. */
export const PRODUCT_FILTERS_MAX = 30;
/** Longest hand-written Google title for a product (Google shows about 60 characters). */
export const PRODUCT_SEARCH_TITLE_MAX = 70;

/** DRAFT = admin only, ACTIVE = on the store, ARCHIVED = withdrawn but kept for order history. */
export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED';

export type ProductBadge = 'BESTSELLER' | 'NEW';

export const PRODUCT_BADGE_LABEL: Record<ProductBadge, string> = {
  BESTSELLER: 'Bestseller',
  NEW: 'New',
};

export const PRODUCT_LIMITS = {
  nameMax: 120,
  descriptionMax: 5000,
  /** Size × Planter × Colour can reach 3 × 6 × 3 = 54. */
  maxVariants: 60,
  maxImages: 8,
  altMin: 3,
  altMax: 160,
  maxHighlights: 12,
  highlightLabelMax: 40,
  highlightValueMax: 200,
  maxTags: 20,
  /** Products in one bundle, and how many of each. */
  maxBundleItems: 10,
  maxBundleQuantity: 20,
  /** "Frequently bought together" products offered beside one product. */
  maxCompanions: 3,
  /** "More about" article: blocks, heading and text lengths. */
  maxStoryBlocks: 8,
  storyHeadingMax: 120,
  storyTextMax: 2000,
  /** A variant with this many or fewer left counts as low stock. */
  lowStock: 5,
} as const;

/** Name given to the only variant of a product that has no options. */
export const DEFAULT_VARIANT_NAME = 'Default';

/** A square product photo as the store shows it. */
export interface ProductPhoto {
  alt: string;
  width: number;
  height: number;
  /** Smallest first. */
  variants: MediaVariant[];
  /** Author and licence, for photos that aren't the shop's own (shown under the photo). */
  credit?: PhotoCredit;
}

/** A product as the store lists it (cards, rows, search). */
export interface Product {
  id: string;
  slug: string;
  name: string;
  badge?: ProductBadge;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  /** Lowest variant price ("from ₹…" when `maxPrice` is higher). */
  price: number;
  /** The cheapest variant's original price, when it is on sale. */
  compareAtPrice?: number;
  maxPrice: number;
  /** Biggest saving across variants (0 = not on sale). */
  discountPercent: number;
  variantCount: number;
  /** Variant added by "Add to cart" on a card (only offered when variantCount is 1). */
  defaultVariantId?: string;
  inStock: boolean;
  /** Main photo, then the one shown on hover. */
  photos: ProductPhoto[];
  isFeatured: boolean;
  createdAt: string;
  /** Star average and count of published reviews (absent with none). */
  rating?: { average: number; count: number };
  /** Sold by quote request only (corporate gifting): cards link to the page instead of adding to cart. */
  bulkOnly?: boolean;
  /** One line under the name on cards and the product page, e.g. "Golden leaves, easy care". */
  tagline?: string;
}

export interface ProductVariant {
  id: string;
  /** Chosen values joined: "Small / Ceramic / White" ("Default" without options). */
  name: string;
  /** One value per product option, in option order ([] without options). */
  options: string[];
  /** Store: index into the product's photos to show for this variant. */
  photoIndex?: number;
  /** Admin: the photo (media id) shown for this variant. */
  imageId?: string;
  sku?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
}

export type ProductHighlight = LabelValue;

/** One line of a bundle's "What's included", as the store shows it. */
export interface BundleItem {
  quantity: number;
  name: string;
  /** The specific variant included, e.g. "Small / White". */
  variantName?: string;
  /** Set when the product is on the store: link, photo and its current price. */
  product?: Product;
  /** Price of this line bought separately (variant or lowest price × quantity). */
  price?: number;
}

/** A "Frequently bought together" product: one exact option the shopper can add with one tap. */
/** One block of a product's "More about" article: a heading and its text (blank lines split paragraphs). */
export interface ProductStoryBlock {
  heading: string;
  text: string;
}

export interface Companion {
  product: Product;
  variantId: string;
  /** e.g. "Set of 3" (absent for a product without options). */
  variantName?: string;
  price: number;
  compareAtPrice?: number;
  inStock: boolean;
}

/** Everything the product page shows. */
export interface ProductDetail extends Product {
  type: ProductType;
  description: string;
  /** What the variants differ by, e.g. Size × Colour ([] = a single variant). */
  options: ProductOption[];
  variants: ProductVariant[];
  /** All photos, main first. */
  photos: ProductPhoto[];
  /** Quick facts, bullet sections and specifications, laid out for this product's type. */
  details: ProductPresentation;
  faqs: ProductFaq[];
  /** "More about" article below the page. */
  story: ProductStoryBlock[];
  /** Hand-written title for its Google result (absent = made from the name and searchPhrase). */
  searchTitle?: string;
  /** Search words of its category (or the nearest one above with some), e.g. "Ceramic Pots for Plants". */
  searchPhrase?: string;
  /** Corporate gifting: quantity bands and perks (absent = an ordinary product with a cart). */
  bulkPricing?: BulkPricing;
  /** Published reviews' summary (absent with none). */
  ratingSummary?: RatingSummary;
  /** Bundles only: the products inside, in order. */
  bundleItems: BundleItem[];
  /** Bundles only: what the items cost bought separately, when every item is on the store. */
  bundleWorth?: number;
  /** Root category first, ending with the product's own category. */
  breadcrumbs: { slug: string; name: string }[];
  /** Chart opened from the "Size guide" link. */
  sizeGuide?: SizeGuide;
  /** "Frequently bought together" (on the store only), in the admin's order. */
  companions: Companion[];
}

export interface ProductQuery {
  category?: string;
  search?: string;
  /** Only discounted products (some variant below its compare-at price). */
  sale?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
  /** Only these products (e.g. recently viewed), at most PRODUCT_SLUGS_MAX. */
  slugs?: string[];
  /** Only products with some option in stock. */
  inStock?: boolean;
  /** Detail filters as "key:value" (e.g. "light:Low light", "petFriendly:true"). Values of one key
   *  are alternatives; different keys must all match. */
  filters?: string[];
}

/** One filter group in the collection's filter drawer (a product detail like Light). */
export interface FacetGroup {
  key: string;
  label: string;
  options: { value: string; label: string; count: number }[];
}

/**
 * What the filter drawer offers for the current collection (category, search, sale). Counts
 * already apply the shopper's other choices, so an option never promises products that aren't there.
 */
export interface ProductFacets {
  /** Products matching everything chosen so far. */
  total: number;
  /** Lowest and highest price in the collection (before price filters), rounded out to the rupee. */
  price: { min: number; max: number };
  /** Of the matching products (ignoring the stock filter), how many can be bought now. */
  inStockCount: number;
  /** Subcategories of the current category (top-level ones when none), with matching counts. */
  categories: { slug: string; name: string; count: number }[];
  groups: FacetGroup[];
}

export const PRODUCT_SLUGS_MAX = 12;

// ───────────────────────────── admin ─────────────────────────────

/** A row in /admin/products. */
export interface AdminProductRow {
  id: string;
  slug: string;
  name: string;
  status: ProductStatus;
  badge?: ProductBadge;
  categoryId: string;
  categoryName: string;
  /** Main photo, smallest sizes first; undefined when there is none yet. */
  thumbnail?: MediaVariant[];
  imageCount: number;
  /** Lowest / highest variant price; undefined with no variants. */
  price?: number;
  maxPrice?: number;
  variantCount: number;
  stock: number;
  /** Variants with 1–5 left. */
  lowStockCount: number;
  isFeatured: boolean;
  updatedAt: string;
}

export interface AdminProductQuery {
  search?: string;
  categoryId?: string;
  status?: ProductStatus;
  /** Only products with a variant that is low or out of stock. */
  lowStock?: boolean;
  page?: number;
  pageSize?: number;
}

export interface AdminProductPhoto {
  /** The uploaded image (MediaAsset). */
  image: MediaAsset;
  alt: string;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  type: ProductType;
  tagline?: string;
  description: string;
  status: ProductStatus;
  badge?: ProductBadge;
  categoryId: string;
  /** "Also show in": other categories that list this product too (e.g. Gifting). */
  extraCategoryIds: string[];
  options: ProductOption[];
  variants: ProductVariant[];
  photos: AdminProductPhoto[];
  /** Free extra rows for the specifications table. */
  highlights: ProductHighlight[];
  attributes: ProductAttributes;
  faqs: ProductFaq[];
  story: ProductStoryBlock[];
  /** Corporate gifting (absent = ordinary product). */
  bulkPricing?: BulkPricing;
  /** Bundles only: the products inside. */
  bundleItems: AdminBundleItem[];
  /** "Frequently bought together" (quantity is always 1). */
  companions: AdminBundleItem[];
  /** Bundles this product is part of (it can't be deleted while it is in one). */
  inBundles: { id: string; name: string }[];
  tags: string[];
  isFeatured: boolean;
  /** Shared size chart picked for this product. */
  sizeGuideId?: string;
  /** Ordered at least once: can be archived but not deleted. */
  hasOrders: boolean;
  /** Hand-written Google title ("" = made from the name and its category's search phrase). */
  searchTitle: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBundleItem {
  productId: string;
  productName: string;
  status: ProductStatus;
  thumbnail?: MediaVariant[];
  /** The product's variants to choose from (one called "Default" when it has no options). */
  variants: { id: string; name: string; price: number }[];
  /** null = the shopper's usual choice (the product as a whole). */
  variantId: string | null;
  quantity: number;
}

export interface CompanionInput {
  productId: string;
  /** Required when the companion has several options. */
  variantId: string | null;
}

export interface BundleItemInput {
  productId: string;
  variantId: string | null;
  quantity: number;
}

export interface ProductVariantInput {
  /** Set to keep (and update) an existing variant; leave out to add one. */
  id?: string;
  /** One value per product option, in option order. The name is made from these. */
  options: string[];
  /** One of the product's photos (media id) to show when this variant is chosen. */
  imageId?: string | null;
  sku?: string | null;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
}

/** Full save from the admin form: variants, photos and highlights are replaced by these lists. */
export interface ProductInput {
  name: string;
  /** Must match the category's type when the category has one. */
  type: ProductType;
  tagline: string | null;
  /** Leave out to make one from the name. */
  slug?: string;
  description: string;
  status: ProductStatus;
  badge: ProductBadge | null;
  categoryId: string;
  /** "Also show in": other categories that list this product too (left out = none). */
  extraCategoryIds?: string[];
  options: ProductOption[];
  variants: ProductVariantInput[];
  /** In display order; the first is the main photo. */
  photos: { imageId: string; alt: string }[];
  /** Free extra rows for the specifications table. */
  highlights: ProductHighlight[];
  /** Type-specific details (see PRODUCT_TYPE_SPECS). */
  attributes: ProductAttributes;
  faqs: ProductFaq[];
  /** "More about" article (left out = none). */
  story?: ProductStoryBlock[];
  /** Corporate gifting: set = sold by quote request only (null or left out = ordinary product). */
  bulkPricing?: BulkPricing | null;
  /** Bundles only (else []): the products inside, in order. */
  bundleItems: BundleItemInput[];
  /** "Frequently bought together" (left out = none). */
  companions?: CompanionInput[];
  tags: string[];
  isFeatured: boolean;
  /** A chart from the Size guides page (null or left out = none). */
  sizeGuideId?: string | null;
  /** Hand-written Google title ("" = made from the name; left out = unchanged). */
  searchTitle?: string;
}
