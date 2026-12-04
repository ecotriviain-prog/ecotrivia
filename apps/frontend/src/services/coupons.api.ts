import type { AdminCoupon, AppliedCoupon, CouponInput, StoreOffer } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Storefront: check a code against the cart; list the codes shown on product pages. */
export const couponsApi = {
  offers: () => http<StoreOffer[]>('/coupons/offers'),
  apply: (code: string, cartId: string) => http<AppliedCoupon>('/coupons/apply', 'POST', { code, cartId }),
};

/** Admin: every coupon, with how often it was used. */
export const adminCouponsApi = {
  list: () => http<AdminCoupon[]>('/admin/coupons'),
  create: (input: CouponInput) => http<AdminCoupon>('/admin/coupons', 'POST', input),
  update: (id: string, input: CouponInput) => http<AdminCoupon>(`/admin/coupons/${id}`, 'PUT', input),
  remove: (id: string) => http<void>(`/admin/coupons/${id}`, 'DELETE'),
};
