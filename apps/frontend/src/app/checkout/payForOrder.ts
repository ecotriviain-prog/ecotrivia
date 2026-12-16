import { RAZORPAY_METHOD, type PaymentMethod } from '@ecotrivia/shared-utility';
import { paymentsApi } from '@/services';
import { openRazorpay } from '@/utils/razorpay';

export type PayResult = { paid: true } | { paid: false; error?: string };

/**
 * Takes payment for an order paid online (UPI, card, net banking or wallet): our server opens a Razorpay order for the total,
 * Razorpay's window takes the money, and our server checks the result and marks the order paid.
 * Resolves `{ paid: false }` if the shopper closes the window; throws if a step fails.
 */
export async function payForOrder(orderId: string, method: PaymentMethod, color: string): Promise<PayResult> {
  const checkout = await paymentsApi.start(orderId);
  const outcome = await openRazorpay(checkout, {
    method: method === 'COD' ? undefined : RAZORPAY_METHOD[method],
    color,
    description: `Order ${orderId}`,
  });
  if (outcome.kind === 'closed') return { paid: false, error: outcome.error };
  await paymentsApi.verify(outcome.result);
  return { paid: true };
}
