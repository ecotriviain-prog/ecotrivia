import { Injectable, NotFoundException } from '@nestjs/common';
import { Category } from '@e-garden/shared-utility';
import { CATEGORY_SEED } from './categories.seed';

@Injectable()
export class CategoriesService {
  private readonly categories: Category[] = [...CATEGORY_SEED];

  findAll(): Category[] {
    return this.categories;
  }

  findBySlug(slug: string): Category {
    const category = this.categories.find((c) => c.slug === slug);
    if (!category) throw new NotFoundException(`Category "${slug}" not found`);
    return category;
  }
}
