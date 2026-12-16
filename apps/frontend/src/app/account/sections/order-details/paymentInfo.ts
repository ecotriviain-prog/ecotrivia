import { PAYMENT_METHOD_LABEL, type Order } from '@ecotrivia/shared-utility';

/** How the order's money stands, in the shopper's words. */
export function paymentInfo(order: Order): { method: string; status: string; paid: boolean } {
  const method = PAYMENT_METHOD_LABEL[order.paymentMethod];
  const wasPaid = order.timeline?.some((e) => e.status === 'PAID') ?? false;
  if (order.paymentMethod === 'COD') {
    if (order.status === 'DELIVERED') return { method, status: 'Paid on delivery', paid: true };
    if (order.status === 'CANCELLED') return { method, status: 'Nothing to pay', paid: false };
    return { method, status: 'Pay when it arrives', paid: false };
  }
  if (order.awaitingPayment) return { method, status: 'Not paid yet', paid: false };
  if (order.status === 'CANCELLED') {
    if (order.refund) return { method, status: order.refund.status === 'REFUNDED' ? 'Refunded' : 'Refund in progress', paid: false };
    return { method, status: wasPaid ? 'Refunded to the same account' : 'Not charged', paid: false };
  }
  return { method, status: 'Paid online', paid: true };
}
