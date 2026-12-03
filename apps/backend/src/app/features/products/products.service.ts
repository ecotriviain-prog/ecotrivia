import { Injectable, NotFoundException } from '@nestjs/common';
import { DEFAULT_PAGE_SIZE, Paginated, Product, ProductSort, slugify } from '@ecotrivia/shared-utility';
import type { Prisma, ProductCatalog } from '../../../generated/prisma/client';
import { isUuid, toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { CreateProductDto } from './dto/create-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';

const ORDER_BY: Record<ProductSort, Prisma.ProductCatalogOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  'price-asc': { price: 'asc' },
  'price-desc': { price: 'desc' },
  rating: { rating: 'desc' },
};

/** Reads from the `semantic.product_catalog` view; writes to `ingestdb.products`. */
@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categories: CategoriesService,
  ) {}

  async findAll(query: QueryProductsDto): Promise<Paginated<Product>> {
    const { category, search, sale, minPrice, maxPrice, sort = 'newest' } = query;
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;

    // A parent category also lists its subcategories' products (404 for an unknown category).
    const categoryIds = category ? await this.categories.idsForShop(category) : undefined;

    const term = search?.trim();
    const where: Prisma.ProductCatalogWhereInput = {
      ...(categoryIds && { categoryId: { in: categoryIds } }),
      ...(sale && { discountPercent: { gt: 0 } }),
      ...(term && {
        OR: [
          { name: { contains: term, mode: 'insensitive' } },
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
    return { items: rows.map(toProduct), total, page, pageSize };
  }

  async findFeatured(): Promise<Product[]> {
    const rows = await this.prisma.productCatalog.findMany({
      where: { isFeatured: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toProduct);
  }

  async findBySlug(slug: string): Promise<Product> {
    const row = await this.prisma.productCatalog.findUnique({ where: { slug } });
    if (!row) throw new NotFoundException(`Product "${slug}" not found`);
    return toProduct(row);
  }

  async findById(id: string): Promise<Product> {
    const row = isUuid(id) ? await this.prisma.productCatalog.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException(`Product "${id}" not found`);
    return toProduct(row);
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const { imageUrl, ...data } = dto;
    const { id } = await this.prisma.product.create({
      data: {
        ...data,
        slug: slugify(dto.name),
        ...(imageUrl && { images: { create: { url: imageUrl, alt: dto.name } } }),
      },
    });
    return this.findById(id);
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    await this.findById(id);
    const { imageUrl, ...data } = dto;
    await this.prisma.product.update({
      where: { id },
      data: {
        ...data,
        // imageUrl replaces the primary image; null/"" removes it.
        ...(imageUrl !== undefined && {
          images: { deleteMany: { position: 0 }, ...(imageUrl && { create: { url: imageUrl, position: 0 } }) },
        }),
      },
    });
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.findById(id);
    await this.prisma.product.delete({ where: { id } });
  }
}

export const toProduct = (row: ProductCatalog): Product => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  description: row.description,
  price: row.price.toNumber(),
  compareAtPrice: toNumber(row.compareAtPrice),
  categoryId: row.categoryId,
  imageUrl: row.imageUrl ?? undefined,
  stock: row.stock,
  rating: row.rating.toNumber(),
  reviewCount: row.reviewCount,
  tags: row.tags,
  isFeatured: row.isFeatured,
  createdAt: row.createdAt.toISOString(),
});
