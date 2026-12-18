import type { AdminCategory, Category, CategoryContent, CategoryInput } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Storefront: active categories (from the `semantic.category_summary` view). */
export const categoriesApi = {
  list: () => http<Category[]>('/categories'),
  /** About text and questions shown under a collection's products. */
  content: (slug: string) => http<CategoryContent>(`/categories/${encodeURIComponent(slug)}/content`),
};

/** Admin: every category, hidden ones included. */
export const adminCategoriesApi = {
  list: () => http<AdminCategory[]>('/admin/categories'),
  create: (input: CategoryInput) => http<AdminCategory>('/admin/categories', 'POST', input),
  update: (id: string, input: Partial<CategoryInput>) => http<AdminCategory>(`/admin/categories/${id}`, 'PATCH', input),
  remove: (id: string) => http<void>(`/admin/categories/${id}`, 'DELETE'),
  /** `ids` = every category under `parentId` (null = top level), in the new order. */
  reorder: (parentId: string | null, ids: string[]) =>
    http<AdminCategory[]>('/admin/categories/order', 'PUT', { parentId, ids }),
};
