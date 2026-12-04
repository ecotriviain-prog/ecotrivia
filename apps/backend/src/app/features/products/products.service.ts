import { Injectable, NotFoundException } from '@nestjs/common';
import {
  DEFAULT_PAGE_SIZE,
  Paginated,
  presentProduct,
  Product,
  ProductAttributes,
  ProductDetail,
  ProductFaq,
  ProductOption,
  ProductHighlight,
  ProductSort,
} from '@ecotrivia/shared-utility';
import type { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { MediaService } from '../media/media.service';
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
  ) {}

  async findAll(query: QueryProductsDto): Promise<Paginated<Product>> {
    const { category, search, sale, minPrice, maxPrice, sort = 'newest' } = query;
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;

    // A parent category also lists its subcategories' products (404 for an unknown category).
    const categoryIds = category ? await this.categories.idsForShop(category) : await this.categories.visibleIds();

    const term = search?.trim();
    const where: Prisma.ProductCatalogWhereInput = {
      ...this.onStore(categoryIds),
      ...(sale && { discountPercent: { gt: 0 } }),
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
    return { items: rows.map(this.card), total, page, pageSize };
  }

  async findFeatured(): Promise<Product[]> {
    const rows = await this.prisma.productCatalog.findMany({
      where: { ...this.onStore(await this.categories.visibleIds()), isFeatured: true },
      orderBy: [{ inStock: 'desc' }, { createdAt: 'desc' }],
      take: FEATURED_COUNT,
    });
    return rows.map(this.card);
  }

  async findBySlug(slug: string): Promise<ProductDetail> {
    const row = await this.findOnStore(slug);
    const [details, breadcrumbs] = await Promise.all([
      this.prisma.productDetail.findUniqueOrThrow({ where: { id: row.id } }),
      this.categories.trail(row.categoryId),
    ]);
    const urlsFor = (v: unknown) => this.media.urlsFor(v);
    const images = details.images as unknown as StoredPhoto[];
    const photoIds = images.map((p) => p.mediaId);
    return {
      ...this.card(row),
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
      breadcrumbs,
    };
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
    return rows.slice(0, RELATED_COUNT).map(this.card);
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

  private card = (row: Parameters<typeof toProduct>[0]) => toProduct(row, (v) => this.media.urlsFor(v));
}
