import type { AdminOrder, AdminOrderList, AdminOrderQuery, Order, OrderStatusInput, PaymentMethod, ShippingAddress } from '@ecotrivia/shared-utility';
import { http, toQueryString } from './http';

export interface PlaceOrderInput {
  cartId: string;
  email: string;
  paymentMethod: PaymentMethod;
  shippingAddress: ShippingAddress;
  couponCode?: string;
  giftMessage?: string;
}

export const ordersApi = {
  place: (input: PlaceOrderInput) => http<Order>('/orders', 'POST', input),
  mine: () => http<Order[]>('/orders/me'),
  byId: (id: string) => http<Order>(`/orders/${id}`),
};

/** Admin: every order. */
export const adminOrdersApi = {
  list: (query: AdminOrderQuery = {}) => http<AdminOrderList>(`/admin/orders${toQueryString(query)}`),
  get: (id: string) => http<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}`),
  setStatus: (id: string, input: OrderStatusInput) => http<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}/status`, 'PATCH', input),
  saveNote: (id: string, note: string) => http<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}/note`, 'PATCH', { note }),
};
