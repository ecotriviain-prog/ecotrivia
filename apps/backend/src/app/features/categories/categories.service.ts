import { Injectable, NotFoundException } from '@nestjs/common';
import { Category } from '@ecotrivia/shared-utility';
import type { CategorySummary } from '../../../generated/prisma/client';
import { PrismaService } from '../../database/prisma.service';

/** Reads from the `semantic.category_summary` view. */
@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Category[]> {
    const rows = await this.prisma.categorySummary.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
    return rows.map(toCategory);
  }

  async findBySlug(slug: string): Promise<Category> {
    const row = await this.prisma.categorySummary.findUnique({ where: { slug } });
    if (!row) throw new NotFoundException(`Category "${slug}" not found`);
    return toCategory(row);
  }
}

const toCategory = (row: CategorySummary): Category => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  description: row.description,
  icon: row.icon,
  productCount: row.productCount,
});
