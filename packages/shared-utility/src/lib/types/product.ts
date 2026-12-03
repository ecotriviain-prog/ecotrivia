export type ProductSort = 'newest' | 'price-asc' | 'price-desc' | 'rating';

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  /** Original price, shown struck-through when the product is on sale. */
  compareAtPrice?: number;
  categoryId: string;
  imageUrl?: string;
  stock: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  isFeatured: boolean;
  createdAt: string;
}

export interface ProductQuery {
  category?: string;
  search?: string;
  /** Only discounted products (price below the compare-at price). */
  sale?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
}
