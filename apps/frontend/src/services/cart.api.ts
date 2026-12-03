import type { Cart } from '@ecotrivia/shared-utility';
import { http } from './http';

export const cartApi = {
  create: () => http<Cart>('/cart', 'POST'),
  get: (cartId: string) => http<Cart>(`/cart/${cartId}`),
  addItem: (cartId: string, productId: string, quantity: number) =>
    http<Cart>(`/cart/${cartId}/items`, 'POST', { productId, quantity }),
  updateItem: (cartId: string, productId: string, quantity: number) =>
    http<Cart>(`/cart/${cartId}/items/${productId}`, 'PATCH', { quantity }),
  removeItem: (cartId: string, productId: string) =>
    http<Cart>(`/cart/${cartId}/items/${productId}`, 'DELETE'),
};
