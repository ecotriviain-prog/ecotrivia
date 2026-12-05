import type { AppliedCoupon, Cart } from '@ecotrivia/shared-utility';
import { formatPrice } from '@ecotrivia/shared-utility';
import { ReactNode } from 'react';
import { Icon } from '@/components';
import { FreeHint, Grand, Item, ItemName, ItemPrice, Items, Pic, Totals } from './CheckoutSummary.style';

interface Props {
  cart: Cart;
  coupon?: AppliedCoupon;
  /** The coupon field, between the items and the totals (left out of the phone's fold-out copy). */
  couponField?: ReactNode;
}

/** Total after a coupon. Free delivery is judged on the items before any coupon, so a code never adds a delivery fee. */
export const payable = (cart: Cart, coupon?: AppliedCoupon) => Math.round((cart.total - (coupon?.discount ?? 0)) * 100) / 100;

/** Items with quantity bubbles, then subtotal, delivery, coupon and total, like a Shopify checkout. */
export function CheckoutSummary({ cart, coupon, couponField }: Props) {
  const freeOver = cart.freeDeliveryOver;
  const remaining = freeOver === undefined ? 0 : freeOver - cart.subtotal;
  return (
    <>
      <Items>
        {cart.items.map((i) => (
          <Item key={i.variantId}>
            <Pic>
              {i.imageUrl ? <img src={i.imageUrl} alt="" width={64} height={64} /> : <Icon name="sprout" size={24} strokeWidth={1.2} />}
              <b aria-label={`Quantity ${i.quantity}`}>{i.quantity}</b>
            </Pic>
            <ItemName>
              <span>{i.name}</span>
              {i.variantName && <small>{i.variantName}</small>}
            </ItemName>
            <ItemPrice>{formatPrice(i.unitPrice * i.quantity)}</ItemPrice>
          </Item>
        ))}
      </Items>
      {couponField}
      <Totals>
        <dt>Subtotal · {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'}</dt>
        <dd>{formatPrice(cart.subtotal)}</dd>
        <dt>Shipping</dt>
        <dd className={cart.shipping === 0 ? 'discount' : undefined}>{cart.shipping === 0 ? 'Free' : formatPrice(cart.shipping)}</dd>
        {coupon && (
          <>
            <dt className="discount">Coupon ({coupon.code})</dt>
            <dd className="discount">−{formatPrice(coupon.discount)}</dd>
          </>
        )}
      </Totals>
      {freeOver !== undefined && remaining > 0 && (
        <FreeHint>Add {formatPrice(remaining)} more for <strong>free delivery</strong>.</FreeHint>
      )}
      <Grand>
        <span>Total</span>
        <span><small>INR</small><strong>{formatPrice(payable(cart, coupon))}</strong></span>
      </Grand>
    </>
  );
}
