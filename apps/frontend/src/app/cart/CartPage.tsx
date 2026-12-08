import { formatPrice } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Container, LoadError, RecentlyViewed } from '@/components';
import { useCart } from '@/context';
import { PATHS } from '@/router/paths';
import { Columns, Empty, Head, Lines, Note, Page, Problem, ShopLink, Subtotal, Summary } from './CartPage.style';
import { CartLine } from './components/cart-line';
import { CartSkeleton } from './components/cart-skeleton';

/** The full cart, laid out like Ugaoo's: a product / price / quantity / total table, subtotal, CHECKOUT, recently viewed. */
export function CartPage() {
  const { cart, cartError, refresh, updateItem, removeItem } = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState<string>();

  const run = async (variantId: string, action: () => Promise<void>) => {
    setBusy(variantId);
    setError(undefined);
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(undefined);
    }
  };

  if (!cart) {
    return (
      <Container>
        <Page>
          {cartError
            ? <LoadError title="We couldn't load your cart" error={cartError} onRetry={() => void refresh().catch(() => undefined)} />
            : <CartSkeleton />}
        </Page>
      </Container>
    );
  }
  const items = cart.items;
  const blocked = items.some((i) => i.stock !== undefined && i.stock < i.quantity);
  const freeOver = cart.freeDeliveryOver;
  const delivery = cart.shipping === 0
    ? 'Delivery is free on this order'
    : `Delivery ${formatPrice(cart.shipping)}${freeOver !== undefined ? `, free on orders above ${formatPrice(freeOver)}` : ''}`;

  return (
    <Container>
      <Page>
        {items.length === 0 ? (
          <Empty>
            <p>Your cart is currently empty</p>
            <Button size="lg" onClick={() => navigate(PATHS.shop)}>Return to shop</Button>
          </Empty>
        ) : (
          <>
            <Head>
              <h1>Cart</h1>
              <ShopLink to={PATHS.shop}>Return to shop</ShopLink>
            </Head>
            <Columns aria-hidden>
              <span>Product</span><span>Price</span><span>Quantity</span><span>Total</span>
            </Columns>
            <Lines aria-label="Items in your cart">
              {items.map((item) => (
                <CartLine
                  key={item.variantId}
                  item={item}
                  busy={busy === item.variantId}
                  onQuantityChange={(q) => run(item.variantId, () => updateItem(item.variantId, q))}
                  onRemove={() => run(item.variantId, () => removeItem(item.variantId))}
                />
              ))}
            </Lines>
            {error && <Problem role="alert">{error}</Problem>}
            <Summary>
              <Subtotal><span>Subtotal</span><span>{formatPrice(cart.subtotal)}</span></Subtotal>
              <Note>Prices include tax. {delivery}; coupons are applied at checkout.</Note>
              <Button size="lg" disabled={blocked} onClick={() => navigate(PATHS.checkout)}>Checkout</Button>
              {blocked && <Note role="alert">Fix the items marked in red to check out.</Note>}
            </Summary>
          </>
        )}
      </Page>
      <RecentlyViewed exclude={items.map((i) => i.slug)} />
    </Container>
  );
}
