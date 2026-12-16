import type { PaymentConfig, RazorpayCheckout, RazorpayPaymentResult } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Online payment (Razorpay) for orders placed with UPI or card. */
export const paymentsApi = {
  config: () => http<PaymentConfig>('/payments/config'),
  /** Opens (or reopens) payment for an order; `timeout` is seconds left to pay. */
  start: (orderId: string) => http<RazorpayCheckout & { timeout: number }>(`/payments/razorpay/orders/${encodeURIComponent(orderId)}`, 'POST'),
  verify: (result: RazorpayPaymentResult) => http<{ orderId: string }>('/payments/razorpay/verify', 'POST', result),
};
