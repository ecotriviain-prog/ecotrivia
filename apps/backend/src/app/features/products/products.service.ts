import { Injectable, NotFoundException } from '@nestjs/common';
import {
  BundleItem,
  Companion,
  DEFAULT_PAGE_SIZE,
  DEFAULT_VARIANT_NAME,
  Paginated,
  presentProduct,
  Product,
  ProductAttributes,
  ProductDetail,
  ProductFaq,
  ProductStoryBlock,
  BulkPricing,
  ProductOption,
  ProductHighlight,
  ProductSort,
} from '@ecotrivia/shared-utility';
import type { Prisma } from '../../../generated/prisma/client';
import { toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { MediaService } from '../media/media.service';
import { ReviewsService } from '../reviews/reviews.service';
import { SizeGuidesService } from '../size-guides/size-guides.service';
import { QueryProductsDto } from './dto/query-products.dto';
import { StoredPhoto, StoredVariant, toPhoto, toProduct, toVariant } from './product-mappers';

const ORDER_BY: Record<ProductSort, Prisma.ProductCatalogOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  'price-asc': { price: 'asc' },
  'price-desc': { price: 'desc' },
};

const RELATED_COUNT = 8;
const FEATURED_COUNT = 12;

/**
 * The store's product reads. Only ACTIVE products in visible categories are shown.
 * Lists read `semantic.product_catalog`; the product page adds `semantic.product_details`.
 * Admin writes live in AdminProductsService.
 */
@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categories: CategoriesService,
    private readonly media: MediaService,
    private readonly sizeGuides: SizeGuidesService,
    private readonly reviews: ReviewsService,
  ) {}

  async findAll(query: QueryProductsDto): Promise<Paginated<Product>> {
    const { category, search, sale, minPrice, maxPrice, slugs, sort = 'newest' } = query;
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;

    // A parent category also lists its subcategories' products (404 for an unknown category).
    const categoryIds = category ? await this.categories.idsForShop(category) : await this.categories.visibleIds();

    const term = search?.trim();
    const where: Prisma.ProductCatalogWhereInput = {
      ...this.onStore(categoryIds),
      ...(sale && { discountPercent: { gt: 0 } }),
      ...(slugs && { slug: { in: slugs } }),
      ...(term && {
        OR: [
          { name: { contains: term, mode: 'insensitive' } },
          { categoryName: { contains: term, mode: 'insensitive' } },
          { tags: { has: term.toLowerCase() } },
        ],
      }),
      ...((minPrice !== undefined || maxPrice !== undefined) && { price: { gte: minPrice, lte: maxPrice } }),
    };

    const [rows, total] = await Promise.all([
      this.prisma.productCatalog.findMany({
        where,
        orderBy: [ORDER_BY[sort], { id: 'asc' }], // id = stable tiebreak for paging
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.productCatalog.count({ where }),
    ]);
    return { items: await this.rated(rows.map(this.card)), total, page, pageSize };
  }

  async findFeatured(): Promise<Product[]> {
    const rows = await this.prisma.productCatalog.findMany({
      where: { ...this.onStore(await this.categories.visibleIds()), isFeatured: true },
      orderBy: [{ inStock: 'desc' }, { createdAt: 'desc' }],
      take: FEATURED_COUNT,
    });
    return this.rated(rows.map(this.card));
  }

  async findBySlug(slug: string): Promise<ProductDetail> {
    const row = await this.findOnStore(slug);
    const [details, breadcrumbs, bundle, sizeGuide, companions, ratingSummary] = await Promise.all([
      this.prisma.productDetail.findUniqueOrThrow({ where: { id: row.id } }),
      this.categories.trail(row.categoryId),
      this.bundleItems(row.id),
      this.sizeGuides.forProduct(row.id),
      this.companions(row.id),
      this.reviews.summary(row.id),
    ]);
    const urlsFor = (v: unknown) => this.media.urlsFor(v);
    const images = details.images as unknown as StoredPhoto[];
    const photoIds = images.map((p) => p.mediaId);
    return {
      ...this.card(row),
      ...(ratingSummary && { rating: { average: ratingSummary.average, count: ratingSummary.count }, ratingSummary }),
      type: details.type,
      tagline: details.tagline ?? undefined,
      description: details.description,
      options: details.options as unknown as ProductOption[],
      variants: (details.variants as unknown as StoredVariant[]).map((v) => toVariant(v, photoIds)),
      photos: images.map((p) => toPhoto(p, urlsFor)),
      details: presentProduct(
        details.type,
        details.attributes as unknown as ProductAttributes,
        details.highlights as unknown as ProductHighlight[],
      ),
      faqs: details.faqs as unknown as ProductFaq[],
      story: details.story as unknown as ProductStoryBlock[],
      ...(details.bulkPricing && { bulkPricing: details.bulkPricing as unknown as BulkPricing }),
      bundleItems: bundle.items,
      bundleWorth: bundle.worth,
      breadcrumbs,
      ...(sizeGuide && { sizeGuide }),
      companions,
    };
  }

  /**
   * "Frequently bought together": companions on the store, each as its chosen option (or its only
   * one). A companion whose chosen option was removed while it still has several is left out.
   */
  private async companions(productId: string): Promise<Companion[]> {
    const rows = await this.prisma.productCompanion.findMany({
      where: { productId },
      orderBy: { position: 'asc' },
      include: { companion: { select: { variants: { select: { id: true, name: true, price: true, compareAtPrice: true, stock: true } } } } },
    });
    if (!rows.length) return [];
    const cards = await this.prisma.productCatalog.findMany({
      where: { id: { in: rows.map((r) => r.companionId) }, ...this.onStore(await this.categories.visibleIds()) },
    });
    return rows.flatMap((r): Companion[] => {
      const card = cards.find((c) => c.id === r.companionId);
      const all = r.companion.variants;
      const v = r.variantId ? all.find((x) => x.id === r.variantId) : all.length === 1 ? all[0] : undefined;
      if (!card || !v) return [];
      return [{
        product: this.card(card),
        variantId: v.id,
        ...(v.name !== DEFAULT_VARIANT_NAME && { variantName: v.name }),
        price: v.price.toNumber(),
        ...(toNumber(v.compareAtPrice) !== undefined && { compareAtPrice: toNumber(v.compareAtPrice) }),
        inStock: v.stock > 0,
      }];
    });
  }

  /** Other products from the same category, topped up from its parent's when there are few. */
  async findRelated(slug: string): Promise<Product[]> {
    const product = await this.findOnStore(slug);
    const trail = await this.categories.trail(product.categoryId);
    const pick = async (categorySlug: string, exclude: string[]) =>
      this.prisma.productCatalog.findMany({
        where: { ...this.onStore(await this.categories.idsForShop(categorySlug)), id: { notIn: exclude } },
        orderBy: [{ inStock: 'desc' }, { isFeatured: 'desc' }, { createdAt: 'desc' }],
        take: RELATED_COUNT - exclude.length + 1,
      });
    let rows = await pick(product.categorySlug, [product.id]);
    if (rows.length < RELATED_COUNT && trail.length > 1) {
      rows = [...rows, ...(await pick(trail[trail.length - 2].slug, [product.id, ...rows.map((r) => r.id)]))];
    }
    return this.rated(rows.slice(0, RELATED_COUNT).map(this.card));
  }

  /** A bundle's contents: items on the store link to their page; the total only counts when all are. */
  private async bundleItems(bundleId: string): Promise<{ items: BundleItem[]; worth?: number }> {
    const rows = await this.prisma.bundleItem.findMany({
      where: { bundleId },
      orderBy: { position: 'asc' },
      include: { product: { select: { name: true } }, variant: { select: { name: true, price: true } } },
    });
    if (!rows.length) return { items: [] };
    const cards = await this.prisma.productCatalog.findMany({
      where: { id: { in: rows.map((r) => r.productId) }, ...this.onStore(await this.categories.visibleIds()) },
    });
    const items = rows.map((r): BundleItem => {
      const card = cards.find((c) => c.id === r.productId);
      const unit = r.variant ? r.variant.price.toNumber() : card ? Number(card.price) : undefined;
      return {
        quantity: r.quantity,
        name: r.product.name,
        variantName: r.variant && r.variant.name !== DEFAULT_VARIANT_NAME ? r.variant.name : undefined,
        product: card ? this.card(card) : undefined,
        price: card && unit !== undefined ? Math.round(unit * r.quantity * 100) / 100 : undefined,
      };
    });
    const worth = items.every((i) => i.price !== undefined) ? items.reduce((n, i) => n + i.price!, 0) : undefined;
    return { items, worth };
  }

  private async findOnStore(slug: string) {
    const row = await this.prisma.productCatalog.findFirst({
      where: { slug, ...this.onStore(await this.categories.visibleIds()) },
    });
    if (!row) throw new NotFoundException(`Product "${slug}" not found`);
    return row;
  }

  /** On the store: active, has something to buy, and its category is shown. */
  private onStore(categoryIds: string[]): Prisma.ProductCatalogWhereInput {
    return { status: 'ACTIVE', variantCount: { gt: 0 }, categoryId: { in: categoryIds } };
  }

  /** Adds each product's star rating (one query for the lot). */
  private async rated(products: Product[]): Promise<Product[]> {
    const ratings = await this.reviews.ratingsFor(products.map((p) => p.id));
    return products.map((p) => (ratings.has(p.id) ? { ...p, rating: ratings.get(p.id) } : p));
  }

  private card = (row: Parameters<typeof toProduct>[0]) => toProduct(row, (v) => this.media.urlsFor(v));
}
