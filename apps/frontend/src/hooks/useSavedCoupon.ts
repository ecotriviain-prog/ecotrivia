import type { AppliedCoupon, Cart } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import { couponsApi } from '@/services';

const KEY = 'ecotrivia.coupon';

interface Saved { cartId: string; code: string }

const read = (cartId?: string): string | undefined => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Saved | null;
    return saved && saved.cartId === cartId ? saved.code : undefined;
  } catch {
    return undefined;
  }
};

const write = (cartId: string, coupon?: AppliedCoupon) => {
  try {
    if (coupon) sessionStorage.setItem(KEY, JSON.stringify({ cartId, code: coupon.code } satisfies Saved));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Private mode without storage: the coupon just won't follow the shopper to the next page.
  }
};

/**
 * A coupon applied on the cart page that follows the shopper to checkout (for this browser tab).
 * Only the code is kept; the saving is asked again whenever the cart's subtotal changes, and a
 * code that no longer applies is dropped quietly.
 */
export function useSavedCoupon(cart?: Pick<Cart, 'id' | 'subtotal'>) {
  const [coupon, setCouponState] = useState<AppliedCoupon>();
  const cartId = cart?.id;
  const subtotal = cart?.subtotal;

  useEffect(() => {
    const code = read(cartId);
    if (!cartId || !code) return;
    let live = true;
    couponsApi.apply(code, cartId)
      .then((c) => { if (live) setCouponState(c); })
      .catch(() => { if (live) { setCouponState(undefined); write(cartId); } });
    return () => { live = false; };
  }, [cartId, subtotal]);

  const setCoupon = useCallback((c?: AppliedCoupon) => {
    setCouponState(c);
    if (cartId) write(cartId, c);
  }, [cartId]);

  return [coupon, setCoupon] as const;
}
