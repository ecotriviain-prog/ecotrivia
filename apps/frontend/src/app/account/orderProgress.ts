import { formatPrice, type Order, type OrderStatus } from '@ecotrivia/shared-utility';

/** How the shopper sees an order: a short status, its colour, and where it is on the way. */
export type OrderStage = 'payment' | 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export const stageOf = (o: Pick<Order, 'status' | 'awaitingPayment'>): OrderStage =>
  o.awaitingPayment
    ? 'payment'
    : ({ PENDING: 'placed', PAID: 'confirmed', SHIPPED: 'shipped', DELIVERED: 'delivered', CANCELLED: 'cancelled' } as const)[o.status];

export const STAGE_LABEL: Record<OrderStage, string> = {
  payment: 'Payment pending',
  placed: 'Placed',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/** The filter tabs on My Orders. "Processing" is everything still on its way. */
export type OrderGroup = 'all' | 'processing' | 'delivered' | 'cancelled';
export const ORDER_GROUPS: { id: OrderGroup; label: string }[] = [
  { id: 'all', label: 'All Orders' },
  { id: 'processing', label: 'Processing' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];
export const groupOf = (status: OrderStatus): Exclude<OrderGroup, 'all'> =>
  status === 'DELIVERED' ? 'delivered' : status === 'CANCELLED' ? 'cancelled' : 'processing';

/** The four steps of the tracker, each done or not, with the day it happened when we know it. */
export interface TrackerStep {
  label: string;
  done: boolean;
  at?: string;
}

const STEPS: { label: string; status: OrderStatus }[] = [
  { label: 'Placed', status: 'PENDING' },
  { label: 'Confirmed', status: 'PAID' },
  { label: 'Shipped', status: 'SHIPPED' },
  { label: 'Delivered', status: 'DELIVERED' },
];
const RANK: Record<OrderStatus, number> = { PENDING: 0, PAID: 1, SHIPPED: 2, DELIVERED: 3, CANCELLED: -1 };

/**
 * Steps up to the order's status are done. A cash-on-delivery order can ship without a "paid" step:
 * Confirmed then counts as done, just without a date.
 */
export function trackerSteps(o: Pick<Order, 'status' | 'createdAt' | 'timeline'>): TrackerStep[] {
  const reached = RANK[o.status];
  return STEPS.map((s, i) => ({
    label: s.label,
    done: i <= reached,
    at: i === 0 ? o.createdAt : o.timeline?.find((e) => e.status === s.status)?.at,
  }));
}

/** When the order was cancelled, if it was. */
export const cancelledAt = (o: Pick<Order, 'timeline'>) => o.timeline?.find((e) => e.status === 'CANCELLED')?.at;

export const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const dayMonth = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
export const dayTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

/**
 * Where a refund goes. Razorpay always returns money to where it came from, which can differ from the
 * method picked at checkout (the payment window lets the shopper switch), so this never names one.
 */
export const REFUND_TO = 'the account you paid from';

/** Was this order paid before it was cancelled? */
export const wasPaid = (o: Pick<Order, 'paymentMethod' | 'timeline'>) =>
  o.paymentMethod !== 'COD' && (o.timeline?.some((e) => e.status === 'PAID') ?? false);

/** One line on what happened to the money of a cancelled order; undefined when nothing was paid. */
export function refundLine(o: Pick<Order, 'paymentMethod' | 'timeline' | 'refund'>): string | undefined {
  const r = o.refund;
  if (r?.status === 'REFUNDED') return `${formatPrice(r.amount)} refunded on ${shortDate(r.refundedAt ?? r.startedAt)}.`;
  if (r) return `Refund of ${formatPrice(r.amount)} started on ${shortDate(r.startedAt)}.`;
  return wasPaid(o) ? 'The amount paid is refunded to the same account.' : undefined;
}
