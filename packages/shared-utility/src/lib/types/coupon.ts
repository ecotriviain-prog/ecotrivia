/**
 * Coupons: a code giving % or ₹ off the items (not delivery), optionally with a minimum order
 * and a last valid day. Checked when the shopper applies it and again when the order is placed.
 */

export type CouponKind = 'PERCENT' | 'AMOUNT';

export const COUPON_LIMITS = {
  codeMin: 3,
  codeMax: 20,
  percentMax: 90,
  amountMax: 100_000,
  noteMax: 200,
} as const;

/** Upper-case letters, numbers and dashes, e.g. WELCOME10, DIWALI-500. */
export const COUPON_CODE_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,19}$/;

/** Shoppers type codes in any case with stray spaces. */
export const normalizeCouponCode = (code: string) => code.trim().toUpperCase().replace(/\s+/g, '');

export interface CouponRule {
  kind: CouponKind;
  /** Percent (1–90) or rupees. */
  value: number;
  /** Items must add up to at least this. */
  minOrder?: number;
  /** Last valid day (YYYY-MM-DD, India time), inclusive. */
  expiresOn?: string;
}

export interface AdminCoupon extends CouponRule {
  id: string;
  code: string;
  isActive: boolean;
  /** Listed under "Offers for you" on product pages; other codes stay private. */
  showOnStore: boolean;
  /** For the team, e.g. "Instagram giveaway". */
  note?: string;
  /** Orders that used it (cancelled ones not counted). */
  uses: number;
  createdAt: string;
}

export interface CouponInput {
  code: string;
  kind: CouponKind;
  value: number;
  minOrder: number | null;
  expiresOn: string | null;
  isActive: boolean;
  showOnStore: boolean;
  note: string | null;
}

/** A code the admin chose to show shoppers (valid today). */
export interface StoreOffer {
  code: string;
  /** "10% off", "₹100 off". */
  label: string;
  minOrder?: number;
  expiresOn?: string;
}

/** Most offers listed on a product page. */
export const STORE_OFFERS_MAX = 3;

/** A code accepted for a cart. */
export interface AppliedCoupon {
  code: string;
  /** "10% off", "₹100 off". */
  label: string;
  discount: number;
}

const rupees = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export const couponLabel = (c: CouponRule) => (c.kind === 'PERCENT' ? `${c.value}% off` : `${rupees(c.value)} off`);

/** Today in India as YYYY-MM-DD. */
export const todayInIndia = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

/** Discount on the items, in rupees (2 decimals); never more than the items cost. */
export function couponDiscount(c: CouponRule, subtotal: number): number {
  const raw = c.kind === 'PERCENT' ? (subtotal * c.value) / 100 : c.value;
  return Math.round(Math.min(raw, subtotal) * 100) / 100;
}

/** Why a code can't be used on these items right now (undefined = it can). */
export function couponProblem(c: CouponRule & { isActive: boolean }, subtotal: number, now = new Date()): string | undefined {
  if (!c.isActive) return "This code isn't valid";
  if (c.expiresOn && todayInIndia(now) > c.expiresOn) return 'This code has expired';
  if (c.minOrder && subtotal < c.minOrder) {
    return `This code needs an order of ${rupees(c.minOrder)} or more: add ${rupees(Math.round((c.minOrder - subtotal) * 100) / 100)} more`;
  }
  return undefined;
}
