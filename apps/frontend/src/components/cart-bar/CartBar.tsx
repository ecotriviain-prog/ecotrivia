import { formatPrice } from '@ecotrivia/shared-utility';
import { useEffect } from 'react';
import { useCart } from '@/context';
import { Icon } from '../icon';
import { Bar, Delivery, Go, GoText, Progress, Thumb } from './CartBar.style';

/** Marks <html> while the banner shows, so the page end and the chat button make room (see GlobalStyles). */
const ATTR = 'data-cart-bar';

/**
 * Phones: a banner floating above the tab bar once the cart has something in it. Left, how far to free
 * delivery; right, the newest item's photo (where added photos fly to), the item count and View cart.
 */
export function CartBar({ show }: { show: boolean }) {
  const { cart, openCart } = useCart();
  const count = cart?.itemCount ?? 0;
  const visible = show && count > 0;

  useEffect(() => {
    if (!visible) return;
    document.documentElement.setAttribute(ATTR, '');
    return () => document.documentElement.removeAttribute(ATTR);
  }, [visible]);

  if (!visible || !cart) return null;

  const newest = cart.items[cart.items.length - 1];
  const freeOver = cart.freeDeliveryOver;
  const short = freeOver !== undefined ? Math.max(0, freeOver - cart.subtotal) : undefined;
  const items = `${count} item${count === 1 ? '' : 's'}`;

  return (
    <Bar role="region" aria-label="Cart">
      <Delivery>
        {short === undefined ? (
          <span>Subtotal <strong>{formatPrice(cart.subtotal)}</strong></span>
        ) : short > 0 ? (
          <>
            <span>Add <strong>{formatPrice(short)}</strong> more for <b>FREE</b> delivery</span>
            <Progress aria-hidden><span style={{ width: `${Math.min(100, (cart.subtotal / freeOver!) * 100)}%` }} /></Progress>
          </>
        ) : (
          <span><Icon name="truck" size={16} /> Yay! <b>FREE</b> delivery unlocked</span>
        )}
      </Delivery>
      <Go type="button" onClick={openCart} aria-haspopup="dialog" aria-label={`View cart, ${items}`}>
        <Thumb data-cart-target aria-hidden>
          {newest?.imageUrl ? <img src={newest.imageUrl} alt="" /> : <Icon name="bag" size={18} />}
        </Thumb>
        <GoText aria-hidden>
          <strong>View cart</strong>
          <small>{items}</small>
        </GoText>
        <Icon name="chevronRight" size={18} />
      </Go>
    </Bar>
  );
}
