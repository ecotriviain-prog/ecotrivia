import { CartItem } from './cart';

export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

/** CARD and UPI are paid online through Razorpay (CARD also covers netbanking and wallets). */
export type PaymentMethod = 'COD' | 'UPI' | 'CARD' | 'NETBANKING' | 'WALLET';

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  COD: 'Cash on delivery',
  UPI: 'UPI',
  CARD: 'Credit / debit card',
  NETBANKING: 'Net banking',
  WALLET: 'Wallet',
};

/** Every way of paying online (through Razorpay), in the order checkout lists them. */
export const ONLINE_PAYMENT_METHODS = ['UPI', 'CARD', 'NETBANKING', 'WALLET'] as const satisfies readonly PaymentMethod[];

/** Razorpay's name for each online method: its payment window opens on that method. */
export const RAZORPAY_METHOD: Record<(typeof ONLINE_PAYMENT_METHODS)[number], string> = {
  UPI: 'upi',
  CARD: 'card',
  NETBANKING: 'netbanking',
  WALLET: 'wallet',
};

/** Paid before delivery, through Razorpay. */
export const isOnlinePayment = (method: PaymentMethod) => method !== 'COD';

/** States and union territories, for the checkout's State list (the store delivers in India only). */
export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
] as const;

/** 6-digit Indian PIN code (never starts with 0). */
export const PIN_CODE_PATTERN = /^[1-9][0-9]{5}$/;

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: string;
  userId?: string;
  email: string;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  subtotal: number;
  /** Coupon discount on the items (0 without one). */
  discount: number;
  couponCode?: string;
  /** Message to pack with a gift order. */
  giftMessage?: string;
  shipping: number;
  total: number;
  status: OrderStatus;
  /** An online-payment order that hasn't been paid yet (it is cancelled if left unpaid). */
  awaitingPayment: boolean;
  /** Set when the order ships. */
  courier?: string;
  trackingNumber?: string;
  createdAt: string;
  /** What has happened to the order so far, oldest first (sent with the shopper's own orders). */
  timeline?: OrderStep[];
  /** The money going back after a cancel, once a refund has been started (shopper's own orders). */
  refund?: OrderRefund;
}

/**
 * A refund as the shopper sees it: started, then refunded. (One that failed at Razorpay shows as
 * started: the team then refunds it by hand.)
 */
export interface OrderRefund {
  amount: number;
  status: 'STARTED' | 'REFUNDED';
  startedAt: string;
  refundedAt?: string;
  /** Razorpay's refund id, to quote when asking about it. */
  reference?: string;
}

/** One step of an order as the shopper sees it. */
export interface OrderStep {
  status: OrderStatus;
  at: string;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'New',
  PAID: 'Paid',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

/**
 * Where an order can go next. Cash-on-delivery orders can ship before they are paid;
 * Delivered and Cancelled are final. Cancelling puts the stock back.
 */
export const ORDER_NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['PAID', 'SHIPPED', 'CANCELLED'],
  PAID: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export const ORDER_LIMITS = { noteMax: 1000, courierMax: 60, trackingMax: 60 } as const;

// ───────────────────────────── shopper cancels ─────────────────────────────

/** Why a shopper cancels: picked from a short list (the team sees it on the order). */
export const ORDER_CANCEL_REASONS = [
  { id: 'MISTAKE', label: 'Ordered by mistake' },
  { id: 'CHANGED_MIND', label: 'Changed my mind' },
  { id: 'BETTER_PRICE', label: 'Found a better price elsewhere' },
  { id: 'TOO_SLOW', label: 'Delivery is taking too long' },
  { id: 'CHANGE_ORDER', label: 'Want to change the items or address' },
  { id: 'OTHER', label: 'Something else' },
] as const;
export type OrderCancelReason = (typeof ORDER_CANCEL_REASONS)[number]['id'];
export const ORDER_CANCEL_DETAILS_MAX = 300;

export interface CancelOrderInput {
  reason: OrderCancelReason;
  /** Optional words of their own (asked for with "Something else"). */
  details?: string;
}

/**
 * A shopper can cancel until the order ships. Not while an online payment is still open:
 * that one cancels itself if it isn't paid in time.
 */
export const canShopperCancel = (o: Pick<Order, 'status' | 'awaitingPayment'>) =>
  !o.awaitingPayment && (o.status === 'PENDING' || o.status === 'PAID');

// ───────────────────────────── admin ─────────────────────────────

/** A row in /admin/orders. */
export interface AdminOrderRow {
  id: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  itemCount: number;
  total: number;
  /** Has a gift message to pack. */
  isGift: boolean;
  /** Where its refund stands, when there is money to send back. */
  refund?: AdminRefundState;
}

/**
 * An order's refund in the admin list. FAILED and NEEDED need the team: a refund that failed, or a
 * cancelled order paid online with no refund started (e.g. cancelled before automatic refunds).
 */
export type AdminRefundState = 'FAILED' | 'NEEDED' | 'PENDING' | 'PROCESSED';
export const REFUND_ATTENTION: AdminRefundState[] = ['FAILED', 'NEEDED'];

/** One refund on the admin order page. */
export interface AdminRefund {
  amount: number;
  status: 'PENDING' | 'PROCESSED' | 'FAILED';
  /** Razorpay's refund id. */
  reference?: string;
  /** Why it failed (Razorpay's words). */
  error?: string;
  startedAt: string;
  processedAt?: string;
  /** Set when it pays for a return request (part of the payment). */
  returnId?: string;
}

/** The admin list, plus how many orders are in each status (ignoring the status filter). */
export interface AdminOrderList {
  items: AdminOrderRow[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<OrderStatus, number>;
  /** Orders whose refund needs the team (FAILED or NEEDED), ignoring the filters. */
  needsRefund: number;
  /** Return requests waiting for the team's answer. */
  returnsWaiting: number;
}

export interface AdminOrderQuery {
  /** Order id, customer name, email or phone. */
  search?: string;
  status?: OrderStatus;
  /** Only orders whose refund needs the team. */
  refund?: 'attention';
  page?: number;
  pageSize?: number;
}

/** One step in an order's history. */
export interface OrderEvent {
  status: OrderStatus;
  note?: string;
  /** Admin email; undefined for the shopper placing the order. */
  by?: string;
  at: string;
}

export interface AdminOrder extends Order {
  /** Private note for the team; never shown to the shopper. */
  adminNote?: string;
  events: OrderEvent[];
  /** Signed-in shopper's account, when there is one. */
  hasAccount: boolean;
  refunds: AdminRefund[];
  /** Money paid online for this cancelled order that can be refunded now (0 when none). */
  refundable: number;
}

export interface OrderStatusInput {
  status: OrderStatus;
  /** Shown in the order history. */
  note?: string;
  courier?: string;
  trackingNumber?: string;
}
