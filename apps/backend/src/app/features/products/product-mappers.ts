import type { MediaVariant, PhotoCredit, Product, ProductBadge, ProductPhoto, ProductVariant } from '@ecotrivia/shared-utility';
import type { ProductCatalog } from '../../../generated/prisma/client';
import { toNumber } from '../../database/db-utils';

/** Turns stored [{ width, height, key }] into browser-ready variants. */
export type UrlsFor = (variants: unknown) => MediaVariant[];

/** A photo as the views store it (card_images / product_details.images). */
export interface StoredPhoto {
  id?: string;
  mediaId?: string;
  alt: string;
  width: number;
  height: number;
  variants: unknown;
  credit?: PhotoCredit | null;
}

/** A variant as product_details.variants stores it (prices come back as JSON numbers). */
export interface StoredVariant {
  id: string;
  name: string;
  options: string[];
  imageId: string | null;
  sku: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
}

export const toPhoto = (p: StoredPhoto, urlsFor: UrlsFor): ProductPhoto => ({
  alt: p.alt,
  width: p.width,
  height: p.height,
  variants: urlsFor(p.variants),
  ...(p.credit && { credit: p.credit }),
});

/** `photoIds` = the product's media ids in display order, to point a variant at its photo. */
export const toVariant = (v: StoredVariant, photoIds: (string | undefined)[] = []): ProductVariant => ({
  id: v.id,
  name: v.name,
  options: v.options ?? [],
  photoIndex: v.imageId && photoIds.includes(v.imageId) ? photoIds.indexOf(v.imageId) : undefined,
  sku: v.sku ?? undefined,
  price: Number(v.price),
  compareAtPrice: v.compareAtPrice == null ? undefined : Number(v.compareAtPrice),
  stock: v.stock,
});

/** A semantic.product_catalog row as the store lists it. */
export const toProduct = (row: ProductCatalog, urlsFor: UrlsFor): Product => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  badge: (row.badge ?? undefined) as ProductBadge | undefined,
  categoryId: row.categoryId,
  categorySlug: row.categorySlug,
  categoryName: row.categoryName,
  price: toNumber(row.price) ?? 0,
  compareAtPrice: toNumber(row.compareAtPrice),
  maxPrice: toNumber(row.maxPrice) ?? 0,
  discountPercent: row.discountPercent,
  variantCount: row.variantCount,
  defaultVariantId: row.defaultVariantId ?? undefined,
  inStock: row.inStock,
  photos: (row.cardImages as unknown as StoredPhoto[]).map((p) => toPhoto(p, urlsFor)),
  isFeatured: row.isFeatured,
  createdAt: row.createdAt.toISOString(),
  ...(row.bulkOnly && { bulkOnly: true }),
  ...(row.tagline?.trim() && { tagline: row.tagline.trim() }),
});
