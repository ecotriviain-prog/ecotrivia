import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AdminCategory, Category, slugify } from '@ecotrivia/shared-utility';
import type { CategorySummary } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

/**
 * Store reads come from `semantic.category_summary` (active categories only, counts
 * include subcategories). Admin reads and all writes use `ingestdb.categories`.
 * Categories nest one level: a subcategory's parent is always top-level.
 */
@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Store ────────────────────────────────────────────────────────────────

  async findAll(): Promise<Category[]> {
    const rows = await this.prisma.categorySummary.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
    return rows.map(toCategory);
  }

  async findBySlug(slug: string): Promise<Category> {
    const row = await this.prisma.categorySummary.findUnique({ where: { slug } });
    if (!row) throw new NotFoundException(`Category "${slug}" not found`);
    return toCategory(row);
  }

  /** The category plus its visible subcategories: what "shop this category" should list. */
  async idsForShop(slug: string): Promise<string[]> {
    const category = await this.findBySlug(slug);
    const children = await this.prisma.categorySummary.findMany({
      where: { parentId: category.id },
      select: { id: true },
    });
    return [category.id, ...children.map((c) => c.id)];
  }

  // ── Admin ────────────────────────────────────────────────────────────────

  async listAll(): Promise<AdminCategory[]> {
    const rows = await this.prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: true, children: true } } },
    });
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: r.description,
      icon: r.icon,
      parentId: r.parentId,
      isActive: r.isActive,
      sortOrder: r.sortOrder,
      productCount: r._count.products,
      childCount: r._count.children,
    }));
  }

  async create(dto: CreateCategoryDto): Promise<AdminCategory> {
    const parentId = dto.parentId ?? null;
    await this.assertValidParent(null, parentId);
    const slug = dto.slug || slugify(dto.name);
    await this.assertSlugFree(slug);
    const last = await this.prisma.category.aggregate({ where: { parentId }, _max: { sortOrder: true } });
    const row = await this.prisma.category.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        icon: dto.icon,
        parentId,
        isActive: dto.isActive ?? true,
        sortOrder: (last._max.sortOrder ?? -1) + 1,
      },
    });
    return this.adminById(row.id);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<AdminCategory> {
    const row = await this.findRow(id);
    if (dto.parentId !== undefined) await this.assertValidParent(id, dto.parentId ?? null);
    if (dto.slug && dto.slug !== row.slug) await this.assertSlugFree(dto.slug);
    const moving = dto.parentId !== undefined && (dto.parentId ?? null) !== row.parentId;
    let sortOrder: number | undefined;
    if (moving) {
      const last = await this.prisma.category.aggregate({ where: { parentId: dto.parentId ?? null }, _max: { sortOrder: true } });
      sortOrder = (last._max.sortOrder ?? -1) + 1;
    }
    await this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        slug: dto.slug || undefined,
        description: dto.description,
        icon: dto.icon,
        parentId: dto.parentId === undefined ? undefined : dto.parentId,
        isActive: dto.isActive,
        sortOrder,
      },
    });
    return this.adminById(id);
  }

  async remove(id: string): Promise<void> {
    await this.findRow(id);
    const [products, children] = await Promise.all([
      this.prisma.product.count({ where: { categoryId: id } }),
      this.prisma.category.count({ where: { parentId: id } }),
    ]);
    if (children) throw new ConflictException('Move or delete its subcategories first.');
    if (products) {
      throw new ConflictException(
        `${products} product${products === 1 ? ' is' : 's are'} in this category. Move them first, or hide the category instead.`,
      );
    }
    await this.prisma.category.delete({ where: { id } });
  }

  /** Re-orders the children of one parent (null = top level). `ids` must list all of them. */
  async reorder(parentId: string | null, ids: string[]): Promise<AdminCategory[]> {
    const siblings = await this.prisma.category.findMany({ where: { parentId }, select: { id: true } });
    const known = new Set(siblings.map((s) => s.id));
    if (ids.length !== known.size || ids.some((i) => !known.has(i))) {
      throw new BadRequestException('ids must list every category at that level exactly once');
    }
    await this.prisma.$transaction(
      ids.map((id, sortOrder) => this.prisma.category.update({ where: { id }, data: { sortOrder } })),
    );
    return this.listAll();
  }

  private async adminById(id: string): Promise<AdminCategory> {
    const found = (await this.listAll()).find((c) => c.id === id);
    if (!found) throw new NotFoundException('Category not found');
    return found;
  }

  private async findRow(id: string) {
    const row = isUuid(id) ? await this.prisma.category.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException('Category not found');
    return row;
  }

  private async assertSlugFree(slug: string) {
    if (await this.prisma.category.findUnique({ where: { slug } })) {
      throw new ConflictException(`The link name "${slug}" is already used by another category`);
    }
  }

  /** One level only: the parent must be top-level, and a category with children can't become a child. */
  private async assertValidParent(id: string | null, parentId: string | null) {
    if (!parentId) return;
    if (parentId === id) throw new BadRequestException("A category can't be inside itself");
    const parent = await this.prisma.category.findUnique({ where: { id: parentId } });
    if (!parent) throw new BadRequestException('Parent category not found');
    if (parent.parentId) throw new BadRequestException('Subcategories can only go one level deep');
    if (id && (await this.prisma.category.count({ where: { parentId: id } }))) {
      throw new BadRequestException('This category has subcategories, so it has to stay top-level');
    }
  }
}

const toCategory = (row: CategorySummary): Category => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  description: row.description,
  icon: row.icon,
  parentId: row.parentId ?? undefined,
  parentSlug: row.parentSlug ?? undefined,
  productCount: row.productCount,
});
