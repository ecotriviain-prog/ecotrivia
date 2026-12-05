import type {
  AdminProduct,
  AdminProductQuery,
  AdminProductRow,
  Paginated,
  PhotoCreditEntry,
  Product,
  ProductDetail,
  ProductInput,
  ProductFacets,
  ProductQuery,
  ProductStatus,
} from '@ecotrivia/shared-utility';
import { http, toQueryString } from './http';

/** Storefront: products on the store (active, in a visible category). */
export const productsApi = {
  list: (query: ProductQuery = {}) => http<Paginated<Product>>(`/products${toQueryString(query)}`),
  /** Filter drawer options and counts for a collection and the shopper's current choices. */
  facets: (query: Omit<ProductQuery, 'sort' | 'page' | 'pageSize' | 'slugs'> = {}) => http<ProductFacets>(`/products/facets${toQueryString(query)}`),
  featured: () => http<Product[]>('/products/featured'),
  /** Author and licence of every freely licensed product photo. */
  photoCredits: () => http<PhotoCreditEntry[]>('/products/photo-credits'),
  bySlug: (slug: string) => http<ProductDetail>(`/products/${encodeURIComponent(slug)}`),
  related: (slug: string) => http<Product[]>(`/products/${encodeURIComponent(slug)}/related`),
};

/** Admin: every product, every status. */
export const adminProductsApi = {
  list: (query: AdminProductQuery = {}) => http<Paginated<AdminProductRow>>(`/admin/products${toQueryString(query)}`),
  get: (id: string) => http<AdminProduct>(`/admin/products/${id}`),
  create: (input: ProductInput) => http<AdminProduct>('/admin/products', 'POST', input),
  update: (id: string, input: ProductInput) => http<AdminProduct>(`/admin/products/${id}`, 'PUT', input),
  setStatus: (id: string, status: ProductStatus) => http<AdminProduct>(`/admin/products/${id}/status`, 'PATCH', { status }),
  remove: (id: string) => http<void>(`/admin/products/${id}`, 'DELETE'),
};
