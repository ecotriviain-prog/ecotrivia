import type { AppliedCoupon, CartTotals } from '@ecotrivia/shared-utility';
import { FREE_SHIPPING_THRESHOLD, formatPrice } from '@ecotrivia/shared-utility';
import { ReactNode } from 'react';
import { Heading, ProgressBar } from '@/components';
import { DiscountRow, Panel, Row, ShippingHint, TotalRow } from './OrderSummary.style';

interface Props {
  totals: CartTotals;
  /** An accepted coupon: shown as a discount line and taken off the total. */
  coupon?: AppliedCoupon;
  /** Shown above the total, e.g. the coupon field at checkout. */
  extra?: ReactNode;
  children?: ReactNode;
}

/** Free delivery is judged on the items before any coupon, so a code never adds a delivery fee. */
export function OrderSummary({ totals, coupon, extra, children }: Props) {
  const discount = coupon?.discount ?? 0;
  const total = Math.round((totals.total - discount) * 100) / 100;
  const remaining = FREE_SHIPPING_THRESHOLD - totals.subtotal;
  const progress = (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100;

  return (
    <Panel aria-label="Order summary">
      <Heading level={2} variant="headlineSm">Order summary</Heading>
      <Row><span>Subtotal</span><span>{formatPrice(totals.subtotal)}</span></Row>
      <Row><span>Shipping</span><span>{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</span></Row>
      <ShippingHint>
        <ProgressBar value={progress} label="Progress to free shipping" />
        {remaining > 0 ? `Add ${formatPrice(remaining)} more for free shipping` : 'You’ve unlocked free shipping'}
      </ShippingHint>
      {coupon && (
        <DiscountRow><span>Coupon ({coupon.code})</span><span>−{formatPrice(discount)}</span></DiscountRow>
      )}
      {extra}
      <TotalRow><span>Total</span><span>{formatPrice(total)}</span></TotalRow>
      {children}
    </Panel>
  );
}
