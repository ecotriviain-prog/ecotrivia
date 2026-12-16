import type { Product, WishlistIds } from '@ecotrivia/shared-utility';
import { http } from './http';

/** The signed-in shopper's wishlist. Adding and removing answer with the ids now saved. */
export const wishlistApi = {
  list: () => http<Product[]>('/wishlist'),
  ids: () => http<WishlistIds>('/wishlist/ids'),
  add: (productId: string) => http<WishlistIds>(`/wishlist/${productId}`, 'PUT'),
  remove: (productId: string) => http<WishlistIds>(`/wishlist/${productId}`, 'DELETE'),
};
