import type { Cart } from '@ecotrivia/shared-utility';
import { http } from './http';

export const cartApi = {
  create: () => http<Cart>('/cart', 'POST'),
  get: (cartId: string) => http<Cart>(`/cart/${cartId}`),
  addItem: (cartId: string, variantId: string, quantity: number) =>
    http<Cart>(`/cart/${cartId}/items`, 'POST', { variantId, quantity }),
  updateItem: (cartId: string, variantId: string, quantity: number) =>
    http<Cart>(`/cart/${cartId}/items/${variantId}`, 'PATCH', { quantity }),
  removeItem: (cartId: string, variantId: string) =>
    http<Cart>(`/cart/${cartId}/items/${variantId}`, 'DELETE'),
};
