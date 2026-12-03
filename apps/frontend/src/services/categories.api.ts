import type { Category } from '@ecotrivia/shared-utility';
import { http } from './http';

export const categoriesApi = {
  list: () => http<Category[]>('/categories'),
};
