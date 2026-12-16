import { AdminRefund, AdminRefundState, formatPrice, OrderStatus, PaymentMethod, ReturnAction, ReturnRequest, ReturnStatus } from '@ecotrivia/shared-utility';
import type { BadgeTone } from '@/components';

export const STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  PENDING: 'tertiary',
  PAID: 'primary',
  SHIPPED: 'secondary',
  DELIVERED: 'neutral',
  CANCELLED: 'error',
};

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  COD: 'Cash on delivery',
  UPI: 'UPI',
  CARD: 'Card',
  NETBANKING: 'Net banking',
  WALLET: 'Wallet',
};

/** Shop time (India), e.g. "4 Dec 2026, 11:35 am". */
export const formatWhen = (iso: string, withTime = true) =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime && { hour: 'numeric', minute: '2-digit' }),
  }).format(new Date(iso));

/** A refund's state in the list (FAILED and NEEDED need the team). */
export const REFUND_LABEL: Record<AdminRefundState, string> = {
  FAILED: 'Refund failed',
  NEEDED: 'Needs refund',
  PENDING: 'Refunding',
  PROCESSED: 'Refunded',
};
export const REFUND_TONE: Record<AdminRefundState, BadgeTone> = { FAILED: 'error', NEEDED: 'error', PENDING: 'tertiary', PROCESSED: 'neutral' };

/** One refund's status on the order page. */
export const REFUND_STATUS_LABEL: Record<AdminRefund['status'], string> = { PENDING: 'On its way', PROCESSED: 'Refunded', FAILED: 'Failed' };
export const REFUND_STATUS_TONE: Record<AdminRefund['status'], BadgeTone> = { PENDING: 'tertiary', PROCESSED: 'primary', FAILED: 'error' };

/** The refund in Razorpay's dashboard. */
export const razorpayRefundUrl = (id: string) => `https://dashboard.razorpay.com/app/refunds/${encodeURIComponent(id)}`;

/** A return request's status badge. */
export const RETURN_TONE: Record<ReturnStatus, BadgeTone> = {
  REQUESTED: 'tertiary',
  APPROVED: 'primary',
  RECEIVED: 'primary',
  REFUNDED: 'neutral',
  REPLACED: 'neutral',
  REJECTED: 'error',
  WITHDRAWN: 'neutral',
};

/** The team's buttons on a return request. */
export const RETURN_ACTION_LABEL: Record<ReturnAction, string> = {
  APPROVE: 'Approve',
  REJECT: 'Reject',
  RECEIVED: 'Mark items received',
  REPLACED: 'Mark replacement sent',
  REFUND: 'Refund through Razorpay',
  REFUND_BY_HAND: 'Mark refunded by hand',
};

/** What the customer asked for, e.g. "Refund ₹59 (₹158 less ₹99 fee)" or "Replacement". */
export const returnAskedFor = (r: Pick<ReturnRequest, 'resolution' | 'refundAmount' | 'itemsTotal' | 'fee'>) =>
  r.resolution === 'REPLACEMENT'
    ? 'Replacement'
    : `Refund ${formatPrice(r.refundAmount)}${r.fee > 0 ? ` (${formatPrice(r.itemsTotal)} less ${formatPrice(r.fee)} fee)` : ''}`;
