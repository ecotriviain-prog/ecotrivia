import type { Category } from '@e-garden/shared-utility';
import { http } from './http';

export const categoriesApi = {
  list: () => http<Category[]>('/categories'),
};
