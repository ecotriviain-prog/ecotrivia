import type { PaymentMethod } from '@ecotrivia/shared-utility';
import { paymentsApi } from '@/services';
import { openRazorpay } from '@/utils/razorpay';

export type PayResult = { paid: true } | { paid: false; error?: string };

/**
 * Takes payment for an order placed with UPI or card: our server opens a Razorpay order for the total,
 * Razorpay's window takes the money, and our server checks the result and marks the order paid.
 * Resolves `{ paid: false }` if the shopper closes the window; throws if a step fails.
 */
export async function payForOrder(orderId: string, method: PaymentMethod, color: string): Promise<PayResult> {
  const checkout = await paymentsApi.start(orderId);
  const outcome = await openRazorpay(checkout, {
    method: method === 'UPI' ? 'upi' : method === 'CARD' ? 'card' : undefined,
    color,
    description: `Order ${orderId}`,
  });
  if (outcome.kind === 'closed') return { paid: false, error: outcome.error };
  await paymentsApi.verify(outcome.result);
  return { paid: true };
}
