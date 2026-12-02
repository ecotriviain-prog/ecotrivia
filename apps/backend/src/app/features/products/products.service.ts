import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DEFAULT_PAGE_SIZE, Paginated, Product, slugify } from '@e-garden/shared-utility';
import { CategoriesService } from '../categories/categories.service';
import { CreateProductDto } from './dto/create-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PRODUCT_SEED } from './products.seed';

@Injectable()
export class ProductsService {
  private products: Product[] = PRODUCT_SEED.map((p) => ({ ...p }));

  constructor(private readonly categories: CategoriesService) {}

  findAll(query: QueryProductsDto): Paginated<Product> {
    const { category, search, minPrice, maxPrice, sort = 'newest' } = query;
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;

    let result = this.products;
    if (category) {
      const categoryId = this.categories.findBySlug(category).id;
      result = result.filter((p) => p.categoryId === categoryId);
    }
    if (search) {
      const term = search.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(term) || p.tags.some((t) => t.includes(term)),
      );
    }
    if (minPrice !== undefined) result = result.filter((p) => p.price >= minPrice);
    if (maxPrice !== undefined) result = result.filter((p) => p.price <= maxPrice);

    const sorters: Record<string, (a: Product, b: Product) => number> = {
      newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
    };
    result = [...result].sort(sorters[sort]);

    const start = (page - 1) * pageSize;
    return { items: result.slice(start, start + pageSize), total: result.length, page, pageSize };
  }

  findFeatured(): Product[] {
    return this.products.filter((p) => p.isFeatured);
  }

  findBySlug(slug: string): Product {
    const product = this.products.find((p) => p.slug === slug);
    if (!product) throw new NotFoundException(`Product "${slug}" not found`);
    return product;
  }

  findById(id: string): Product {
    const product = this.products.find((p) => p.id === id);
    if (!product) throw new NotFoundException(`Product "${id}" not found`);
    return product;
  }

  create(dto: CreateProductDto): Product {
    const product: Product = {
      id: randomUUID(),
      slug: slugify(dto.name),
      rating: 0,
      reviewCount: 0,
      tags: [],
      isFeatured: false,
      createdAt: new Date().toISOString(),
      ...dto,
    };
    this.products.push(product);
    return product;
  }

  update(id: string, dto: UpdateProductDto): Product {
    const product = this.findById(id);
    Object.assign(product, dto);
    return product;
  }

  remove(id: string): void {
    this.findById(id);
    this.products = this.products.filter((p) => p.id !== id);
  }

  /** Decrements stock; called when an order is placed. */
  reserveStock(id: string, quantity: number): void {
    const product = this.findById(id);
    product.stock = Math.max(0, product.stock - quantity);
  }
}
