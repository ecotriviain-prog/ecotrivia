import type { Paginated, Product, ProductQuery } from '@ecotrivia/shared-utility';
import { http, toQueryString } from './http';

export const productsApi = {
  list: (query: ProductQuery = {}) => http<Paginated<Product>>(`/products${toQueryString(query)}`),
  featured: () => http<Product[]>('/products/featured'),
  bySlug: (slug: string) => http<Product>(`/products/${slug}`),
};
