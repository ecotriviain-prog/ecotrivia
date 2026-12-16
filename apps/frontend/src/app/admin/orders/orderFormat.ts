import { OrderStatus, PaymentMethod } from '@ecotrivia/shared-utility';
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
