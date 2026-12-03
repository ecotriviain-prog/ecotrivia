import type { Order, PaymentMethod, ShippingAddress } from '@ecotrivia/shared-utility';
import { http } from './http';

export interface PlaceOrderInput {
  cartId: string;
  email: string;
  paymentMethod: PaymentMethod;
  shippingAddress: ShippingAddress;
}

export const ordersApi = {
  place: (input: PlaceOrderInput) => http<Order>('/orders', 'POST', input),
  mine: () => http<Order[]>('/orders/me'),
  byId: (id: string) => http<Order>(`/orders/${id}`),
};
