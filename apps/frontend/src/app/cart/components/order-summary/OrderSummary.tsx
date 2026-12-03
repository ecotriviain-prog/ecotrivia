import type { CartTotals } from '@ecotrivia/shared-utility';
import { FREE_SHIPPING_THRESHOLD, formatPrice } from '@ecotrivia/shared-utility';
import { ReactNode } from 'react';
import { Heading, ProgressBar } from '@/components';
import { Panel, Row, ShippingHint, TotalRow } from './OrderSummary.style';

export function OrderSummary({ totals, children }: { totals: CartTotals; children?: ReactNode }) {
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
      <TotalRow><span>Total</span><span>{formatPrice(totals.total)}</span></TotalRow>
      {children}
    </Panel>
  );
}
