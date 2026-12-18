import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AttributeField,
  BulkPricing,
  BundleItem,
  Companion,
  DEFAULT_PAGE_SIZE,
  DEFAULT_VARIANT_NAME,
  filterableFields,
  Paginated,
  PhotoCredit,
  PhotoCreditEntry,
  presentProduct,
  Product,
  ProductAttributes,
  ProductDetail,
  ProductFacets,
  ProductFaq,
  ProductHighlight,
  ProductOption,
  ProductPhoto,
  ProductSort,
  ProductStoryBlock,
  ProductType,
  ProductVariant,
} from '@ecotrivia/shared-utility';
import { Prisma } from '../../../generated/prisma/client';
import { toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { MediaService } from '../media/media.service';
import { ReviewsService } from '../reviews/reviews.service';
import { SizeGuidesService } from '../size-guides/size-guides.service';
import { ProductFiltersDto, QueryProductsDto } from './dto/query-products.dto';
import { StoredPhoto, StoredVariant, toPhoto, toProduct, toVariant } from './product-mappers';

const ORDER_BY: Record<ProductSort, Prisma.ProductCatalogOrderByWithRelationInput[]> = {
  featured: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
  newest: [{ createdAt: 'desc' }],
  'price-asc': [{ price: 'asc' }],
  'price-desc': [{ price: 'desc' }],
  'name-asc': [{ name: 'asc' }],
  'name-desc': [{ name: 'desc' }],
};

/** Every detail any product type can be filtered by, for checking ?filter= keys. */
const ALL_FILTERABLE = new Map(filterableFields(['PLANT', 'SEED', 'POT', 'CARE', 'TOOL', 'DECOR', 'BUNDLE']).map((f) => [f.key, f]));

type AttrValue = string | boolean;
/** "light:Low light" → { light: ['Low light'] }; yes/no details become booleans. 400 for an unknown detail. */
export function parseFilters(raw: string[] = []): Map<string, AttrValue[]> {
  const out = new Map<string, AttrValue[]>();
  for (const f of raw) {
    const at = f.indexOf(':');
    const key = f.slice(0, at);
    const text = f.slice(at + 1);
    const field = ALL_FILTERABLE.get(key);
    if (!field) throw new BadRequestException(`Can't filter by "${key}"`);
    const known = field.kind === 'yesno' ? ['true', 'false'] : (field.options ?? []);
    if (!known.includes(text)) throw new BadRequestException(`"${text}" isn't a choice for ${field.label}`);
    const value: AttrValue = field.kind === 'yesno' ? text === 'true' : text;
    const list = out.get(key) ?? [];
    if (!list.includes(value)) list.push(value);
    out.set(key, list);
  }
  return out;
}

/** A row's detail matches one of the chosen values. */
const matches = (attrs: Record<string, unknown>, key: string, values: AttrValue[]) => values.includes(attrs?.[key] as AttrValue);

/** A product as the Merchant Center feed needs it (see feedProducts). */
export interface FeedProduct {
  id: string;
  slug: string;
  name: string;
  type: ProductType;
  categoryId: string;
  description: string;
  /** Sold by quote request only: not buyable online, so left out of shopping feeds. */
  bulkOnly: boolean;
  /** Hand-written Google title ("" = none). */
  searchTitle: string;
  /** Its category's search words (or the nearest above); "" = none. */
  searchPhrase: string;
  options: ProductOption[];
  variants: ProductVariant[];
  photos: ProductPhoto[];
}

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
    const { slugs, sort = 'newest' } = query;
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;

    const filters = parseFilters(query.filters);
    const where: Prisma.ProductCatalogWhereInput = {
      AND: [
        await this.scope(query),
        ...(slugs ? [{ slug: { in: slugs } }] : []),
        ...this.choices(query, filters),
      ],
    };

    const [rows, total] = await Promise.all([
      this.prisma.productCatalog.findMany({
        where,
        orderBy: [...ORDER_BY[sort], { id: 'asc' }], // id = stable tiebreak for paging
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.productCatalog.count({ where }),
    ]);
    return { items: await this.rated(rows.map(this.card)), total, page, pageSize };
  }

  /**
   * The filter drawer for a collection: price range, stock, subcategories and every detail its
   * products have, each with how many products it would show given the shopper's other choices.
   */
  async facets(query: ProductFiltersDto): Promise<ProductFacets> {
    const filters = parseFilters(query.filters);
    const [found, all] = await Promise.all([
      this.scope(query).then((where) =>
        this.prisma.productCatalog.findMany({ where, select: { id: true, price: true, inStock: true, categoryId: true, extraCategoryIds: true, type: true, attributes: true } }),
      ),
      this.prisma.categorySummary.findMany({ select: { id: true, slug: true, name: true, parentId: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
    ]);
    const rows = found.map((r) => ({ ...r, price: toNumber(r.price) ?? 0, attributes: (r.attributes ?? {}) as Record<string, unknown> }));

    const { minPrice, maxPrice } = query;
    const priceOk = (p: number) => (minPrice === undefined || p >= minPrice) && (maxPrice === undefined || p <= maxPrice);
    /** Passes every choice except the detail `skip` (and the stock filter unless `stock`). */
    const passes = (r: (typeof rows)[number], skip?: string, stock = true) =>
      priceOk(r.price) &&
      (!stock || !query.inStock || r.inStock) &&
      [...filters].every(([key, values]) => key === skip || matches(r.attributes, key, values));
    const matching = rows.filter((r) => passes(r));

    const types = [...new Set(rows.map((r) => r.type as ProductType))];
    const groups = filterableFields(types).flatMap((f: AttributeField) => {
      const pool = rows.filter((r) => passes(r, f.key));
      const values: { value: AttrValue; label: string }[] =
        f.kind === 'yesno' ? [{ value: true, label: 'Yes' }, { value: false, label: 'No' }] : (f.options ?? []).map((o) => ({ value: o, label: o }));
      const chosen = filters.get(f.key) ?? [];
      const options = values
        .map((v) => ({ value: String(v.value), label: v.label, count: pool.filter((r) => r.attributes[f.key] === v.value).length }))
        .filter((o, i) => o.count > 0 || chosen.includes(values[i].value));
      return options.length ? [{ key: f.key, label: f.label, options }] : [];
    });

    // Subcategories of the current one (top level when none), counted through every level below.
    const current = query.category ? all.find((c) => c.slug === query.category) : undefined;
    const below = (id: string) => {
      const ids = [id];
      for (let i = 0; i < ids.length; i++) for (const c of all) if (c.parentId === ids[i]) ids.push(c.id);
      return new Set(ids);
    };
    const categories = all
      .filter((c) => c.parentId === (current?.id ?? null))
      .map((c) => {
        const ids = below(c.id);
        return { slug: c.slug, name: c.name, count: matching.filter((r) => ids.has(r.categoryId) || r.extraCategoryIds.some((e) => ids.has(e))).length };
      })
      .filter((c) => c.count > 0);

    const prices = rows.map((r) => r.price);
    return {
      total: matching.length,
      price: { min: prices.length ? Math.floor(Math.min(...prices)) : 0, max: prices.length ? Math.ceil(Math.max(...prices)) : 0 },
      inStockCount: rows.filter((r) => passes(r, undefined, false) && r.inStock).length,
      categories,
      groups,
    };
  }

  /** The collection itself: category (with everything below it), search and sale, on the store. */
  private async scope(q: ProductFiltersDto): Promise<Prisma.ProductCatalogWhereInput> {
    // A parent category also lists its subcategories' products (404 for an unknown category).
    // A product also shown in the collection is listed only while its own category is on the store.
    const categoryIds = q.category ? await this.categories.idsForShop(q.category) : await this.categories.visibleIds();
    const visible = q.category ? await this.categories.visibleIds() : categoryIds;
    const term = q.search?.trim();
    return {
      AND: [
        q.category ? { ...this.inCollection(categoryIds), categoryId: { in: visible } } : this.onStore(categoryIds),
        ...(q.sale ? [{ discountPercent: { gt: 0 } }] : []),
        ...(term
          ? [{
              OR: [
                { name: { contains: term, mode: 'insensitive' as const } },
                { categoryName: { contains: term, mode: 'insensitive' as const } },
                { tags: { has: term.toLowerCase() } },
              ],
            }]
          : []),
      ],
    };
  }

  /** The shopper's choices within the collection: price, stock, details (values of one detail are alternatives). */
  private choices(q: ProductFiltersDto, filters: Map<string, AttrValue[]>): Prisma.ProductCatalogWhereInput[] {
    return [
      ...(q.minPrice !== undefined || q.maxPrice !== undefined ? [{ price: { gte: q.minPrice, lte: q.maxPrice } }] : []),
      ...(q.inStock ? [{ inStock: true }] : []),
      ...[...filters].map(([key, values]) => ({ OR: values.map((v) => ({ attributes: { path: [key], equals: v } })) })),
    ];
  }

  /** Credited photos of products on the store, by product name. */
  async photoCredits(): Promise<PhotoCreditEntry[]> {
    const products = await this.prisma.productCatalog.findMany({
      where: this.onStore(await this.categories.visibleIds()),
      select: { id: true, slug: true, name: true },
      orderBy: { name: 'asc' },
    });
    const images = await this.prisma.productImage.findMany({
      where: { productId: { in: products.map((p) => p.id) }, media: { credit: { not: Prisma.DbNull } } },
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      select: { productId: true, media: { select: { variants: true, credit: true } } },
    });
    const byProduct = new Map(products.map((p) => [p.id, p]));
    // The same photo used more than once on a product is credited once.
    const seen = new Set<string>();
    return images
      .filter((i) => {
        const key = `${i.productId} ${(i.media.credit as unknown as PhotoCredit).sourceUrl}`;
        return !seen.has(key) && !!seen.add(key);
      })
      .map((i) => {
        const p = byProduct.get(i.productId)!;
        const smallest = this.media.urlsFor(i.media.variants).slice(0, 1);
        return { product: { slug: p.slug, name: p.name }, thumbnail: smallest, credit: i.media.credit as unknown as PhotoCredit };
      })
      .sort((a, b) => a.product.name.localeCompare(b.product.name));
  }

  async findFeatured(): Promise<Product[]> {
    const rows = await this.prisma.productCatalog.findMany({
      where: { ...this.onStore(await this.categories.visibleIds()), isFeatured: true },
      orderBy: [{ inStock: 'desc' }, { createdAt: 'desc' }],
      take: FEATURED_COUNT,
    });
    return this.rated(rows.map(this.card));
  }

  /** Every product on the store, for the sitemap: its address, category, last change and photos. */
  async sitemapEntries(): Promise<{ slug: string; categoryId: string; updatedAt: Date; photos: Product['photos'] }[]> {
    const rows = await this.prisma.productCatalog.findMany({
      where: this.onStore(await this.categories.visibleIds()),
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map((r) => ({ slug: r.slug, categoryId: r.categoryId, updatedAt: r.updatedAt, photos: this.card(r).photos }));
  }

  /**
   * Every product on the store with its options, photos and text, for the Google Merchant Center
   * feed: two queries for the whole catalogue (the product page's per-product reads would be hundreds).
   */
  async feedProducts(): Promise<FeedProduct[]> {
    const rows = await this.prisma.productCatalog.findMany({
      where: this.onStore(await this.categories.visibleIds()),
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    const [details, phrases] = await Promise.all([
      this.prisma.productDetail.findMany({ where: { id: { in: rows.map((r) => r.id) } } }),
      this.categories.searchPhrases(),
    ]);
    const byId = new Map(details.map((d) => [d.id, d]));
    return rows.flatMap((r) => {
      const d = byId.get(r.id);
      if (!d) return [];
      const images = d.images as unknown as StoredPhoto[];
      const photoIds = images.map((p) => p.mediaId);
      return [{
        id: r.id,
        slug: r.slug,
        name: r.name,
        type: d.type,
        categoryId: r.categoryId,
        description: d.description,
        bulkOnly: r.bulkOnly,
        searchTitle: d.searchTitle,
        searchPhrase: phrases.get(r.categoryId) ?? '',
        options: d.options as unknown as ProductOption[],
        variants: (d.variants as unknown as StoredVariant[]).map((v) => toVariant(v, photoIds)),
        photos: images.map((p) => toPhoto(p, (v) => this.media.urlsFor(v))),
      }];
    });
  }

  /** Which of these products are on sale now (the rest are hidden, archived or in a hidden category). */
  async onStoreIds(ids: string[]): Promise<Set<string>> {
    if (!ids.length) return new Set();
    const rows = await this.prisma.productCatalog.findMany({
      where: { id: { in: ids }, ...this.onStore(await this.categories.visibleIds()) },
      select: { id: true },
    });
    return new Set(rows.map((r) => r.id));
  }

  /** Shop cards for these products, in the order given; ones not on sale now are left out. */
  async cardsByIds(ids: string[]): Promise<Product[]> {
    if (!ids.length) return [];
    const rows = await this.prisma.productCatalog.findMany({
      where: { id: { in: ids }, ...this.onStore(await this.categories.visibleIds()) },
    });
    const byId = new Map(rows.map((r) => [r.id, r]));
    return this.rated(ids.flatMap((id) => (byId.has(id) ? [this.card(byId.get(id)!)] : [])));
  }

  async findBySlug(slug: string): Promise<ProductDetail> {
    const row = await this.findOnStore(slug);
    const [details, breadcrumbs, bundle, sizeGuide, companions, ratingSummary, phrases] = await Promise.all([
      this.prisma.productDetail.findUniqueOrThrow({ where: { id: row.id } }),
      this.categories.trail(row.categoryId),
      this.bundleItems(row.id),
      this.sizeGuides.forProduct(row.id),
      this.companions(row.id),
      this.reviews.summary(row.id),
      this.categories.searchPhrases(),
    ]);
    const searchPhrase = phrases.get(row.categoryId);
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
      ...(details.searchTitle.trim() && { searchTitle: details.searchTitle.trim() }),
      ...(searchPhrase && { searchPhrase }),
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

  /** A collection: products whose own category is one of these, or that are also shown in one ("Also show in"). */
  private inCollection(categoryIds: string[]): Prisma.ProductCatalogWhereInput {
    return {
      status: 'ACTIVE',
      variantCount: { gt: 0 },
      OR: [{ categoryId: { in: categoryIds } }, { extraCategoryIds: { hasSome: categoryIds } }],
    };
  }

  /** Adds each product's star rating (one query for the lot). */
  private async rated(products: Product[]): Promise<Product[]> {
    const ratings = await this.reviews.ratingsFor(products.map((p) => p.id));
    return products.map((p) => (ratings.has(p.id) ? { ...p, rating: ratings.get(p.id) } : p));
  }

  private card = (row: Parameters<typeof toProduct>[0]) => toProduct(row, (v) => this.media.urlsFor(v));
}
