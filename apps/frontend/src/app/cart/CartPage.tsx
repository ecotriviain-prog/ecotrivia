import { formatPrice } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Container, DECOR, GardenGround, Icon, LoadError, RecentlyViewed } from '@/components';
import { useCart } from '@/context';
import { useSavedCoupon } from '@/hooks/useSavedCoupon';
import { PATHS } from '@/router/paths';
import { CouponField } from '@/app/checkout/components/coupon-field';
import { payable } from '@/app/checkout/components/checkout-summary';
import {
  BackPill, Columns, CouponBar, Empty, Grand, Hero, HeroCopy, HeroLeaves, HeroPhoto, Layout, Lines, Note, Page, Problem,
  Summary, Table, Totals, Trust,
} from './CartPage.style';
import { CartLine } from './components/cart-line';
import { CartSkeleton } from './components/cart-skeleton';

/** Why shop here, under the checkout button. */
const TRUST = [
  { icon: 'shield', label: 'Secure payments' },
  { icon: 'leaf', label: 'Eco-friendly shopping' },
  { icon: 'whatsapp', label: 'Help on WhatsApp' },
] as const;

/**
 * The cart: a garden-photo banner ("Your Cart"), the items as a table on wide screens and as
 * cards on phones, a coupon bar, and an order summary card with Proceed to Checkout.
 */
export function CartPage() {
  const { cart, cartError, refresh, updateItem, removeItem } = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState<string>();
  const [coupon, setCoupon] = useSavedCoupon(cart ?? undefined);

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

  const hero = (
    <Hero>
      <HeroPhoto aria-hidden>
        <source media="(max-width: 600px)" srcSet={DECOR.cartHeroSmall} />
        <img src={DECOR.cartHero} srcSet={`${DECOR.cartHeroSmall} 900w, ${DECOR.cartHero} 1800w`} sizes="70vw" alt="" />
      </HeroPhoto>
      <HeroLeaves src={DECOR.corner} alt="" aria-hidden $at="left" />
      <HeroLeaves src={DECOR.corner} alt="" aria-hidden $at="right" />
      <Container>
        <HeroCopy>
          <h1>Your Cart</h1>
          <p>Green choices for a greener tomorrow</p>
          <BackPill to={PATHS.shop}><Icon name="arrowLeft" size={18} /> Continue Shopping</BackPill>
        </HeroCopy>
      </Container>
    </Hero>
  );

  if (!cart) {
    return (
      <>
        {hero}
        <Container>
          <Page>
            {cartError
              ? <LoadError title="We couldn't load your cart" error={cartError} onRetry={() => void refresh().catch(() => undefined)} />
              : <CartSkeleton />}
          </Page>
        </Container>
      </>
    );
  }

  const items = cart.items;
  const blocked = items.some((i) => i.stock !== undefined && i.stock < i.quantity);
  const freeOver = cart.freeDeliveryOver;
  const remaining = freeOver === undefined ? 0 : freeOver - cart.subtotal;

  return (
    <>
      {hero}
      <Container>
        <Page>
          {items.length === 0 ? (
            <Empty>
              <img src={DECOR.leaf} alt="" width={120} height={96} />
              <h2>Your cart is empty</h2>
              <p>Find a plant, a pot or a packet of seeds you'll love.</p>
              <Button size="lg" endIcon="arrowRight" onClick={() => navigate(PATHS.shop)}>Start shopping</Button>
            </Empty>
          ) : (
            <Layout>
              <div>
                <Table>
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
                </Table>
                {error && <Problem role="alert">{error}</Problem>}
                <CouponBar>
                  <CouponField cartId={cart.id} coupon={coupon} onChange={setCoupon} />
                </CouponBar>
              </div>

              <Summary aria-labelledby="cart-summary">
                <h2 id="cart-summary">Order Summary</h2>
                <Totals>
                  <dt>Subtotal ({cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'})</dt>
                  <dd>{formatPrice(cart.subtotal)}</dd>
                  <dt>Shipping</dt>
                  <dd className={cart.shipping === 0 ? 'good' : undefined}>{cart.shipping === 0 ? 'Free' : formatPrice(cart.shipping)}</dd>
                  {coupon && (
                    <>
                      <dt className="good">Coupon ({coupon.code})</dt>
                      <dd className="good">−{formatPrice(coupon.discount)}</dd>
                    </>
                  )}
                </Totals>
                {remaining > 0 && <Note>Add {formatPrice(remaining)} more for <strong>free delivery</strong>.</Note>}
                <Grand><span>Total</span><strong>{formatPrice(payable(cart, coupon))}</strong></Grand>
                <Button size="lg" fullWidth startIcon="lock" endIcon="arrowRight" disabled={blocked} onClick={() => navigate(PATHS.checkout)}>
                  Proceed to Checkout
                </Button>
                {blocked && <Note role="alert" className="bad">Fix the items marked in red to check out.</Note>}
                <Note>Prices include tax.</Note>
                <Trust>
                  {TRUST.map((t) => (
                    <li key={t.label}><Icon name={t.icon} size={24} strokeWidth={1.5} /><span>{t.label}</span></li>
                  ))}
                </Trust>
              </Summary>
            </Layout>
          )}
          <RecentlyViewed exclude={items.map((i) => i.slug)} />
        </Page>
      </Container>
      <GardenGround>Together for<br />a Greener Tomorrow</GardenGround>
    </>
  );
}
