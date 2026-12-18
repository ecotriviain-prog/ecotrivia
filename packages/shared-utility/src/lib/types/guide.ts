import type { MediaAsset, MediaVariant } from './media';
import type { Product, ProductStatus } from './product';

/** Plant care guides: articles at /guides/<slug>, written in Admin › Guides. */
export const GUIDE_LIMITS = {
  titleMin: 5,
  titleMax: 110,
  summaryMin: 20,
  summaryMax: 300,
  bodyMin: 100,
  bodyMax: 30000,
  /** Recommended products shown under the article. */
  maxProducts: 8,
} as const;

/** A guide in a list (the guides page, "More guides"). */
export interface GuideCard {
  slug: string;
  title: string;
  summary: string;
  /** The guide's own cover, else the first recommended product's photo. Smallest first. */
  cover?: MediaVariant[];
  /** ISO date-times. */
  publishedAt: string;
  updatedAt: string;
  /** Filed under (only while that category is on the store). */
  category?: { slug: string; name: string };
  /** Reading time at about 200 words a minute. */
  readMinutes: number;
}

/** A guide's own page. */
export interface Guide extends GuideCard {
  /** Simple formatting: see guideBlocks. */
  body: string;
  /** Recommended products that are on sale now, in order. */
  products: Product[];
  /** A few other published guides, newest first. */
  more: GuideCard[];
}

/** A recommended product as the admin sees it. */
export interface AdminGuideProduct {
  productId: string;
  name: string;
  status: ProductStatus;
  /** Smallest first. */
  thumbnail: MediaVariant[];
}

export interface AdminGuide {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  cover: MediaAsset | null;
  categoryId: string | null;
  products: AdminGuideProduct[];
  isPublished: boolean;
  publishedAt: string | null;
  updatedAt: string;
}

export interface GuideInput {
  title: string;
  /** Optional on create: made from the title. */
  slug?: string;
  summary: string;
  body: string;
  /** An uploaded "promo" (4 : 3) picture; null = none. */
  coverId: string | null;
  categoryId: string | null;
  productIds: string[];
  isPublished: boolean;
}
