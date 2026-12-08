import { CartItem, formatPrice, MAX_CART_ITEM_QUANTITY, Product } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '@/context';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import { Button } from '../button';
import { Icon } from '../icon';
import { ProductCard } from '../product-card';
import { ProgressBar } from '../progress-bar';
import { QuantityInput } from '../quantity-input';
import { Rail } from '../rail';
import { SideDrawer } from '../side-drawer';
import { LoadError } from '../status-message';
import {
  Bottom, Breakdown, Empty, FreeDelivery, Info, Line, Lines, Price, Problem, Recommended, Side, Thumb, Total, Warn,
} from './CartDrawer.style';

/** Featured products, fetched once per visit, for "Recommended products". */
let featured: Promise<Product[]> | undefined;
const loadFeatured = () => {
  featured ??= productsApi.featured().catch(() => {
    featured = undefined;
    return [];
  });
  return featured;
};

/** In a 450px panel: two cards and a peek of the third. */
const PER_VIEW = { lg: 2.2, md: 2.2, sm: 2.2, xs: 1.7 };

/**
 * The cart as a drawer, like Ugaoo's: free-delivery progress, the lines (bin + −/+ pill),
 * recommended products, and a pinned total with a fold-out breakdown and CHECKOUT.
 * Opened from the header bag and after Add to cart; closes when the page changes.
 */
export function CartDrawer() {
  const { cart, cartError, refresh, pending, addError, drawerOpen, closeCart, updateItem, removeItem } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState<string>();
  const [breakdown, setBreakdown] = useState(false);
  const [picks, setPicks] = useState<Product[]>([]);

  useEffect(() => closeCart(), [pathname, closeCart]);
  useEffect(() => {
    if (!drawerOpen) return;
    setError(undefined);
    let live = true;
    loadFeatured().then((p) => live && setPicks(p));
    return () => { live = false; };
  }, [drawerOpen]);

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

  const items = cart?.items ?? [];
  const inCart = new Set(items.map((i) => i.productId));
  const recommended = picks.filter((p) => p.inStock && !p.bulkOnly && !inCart.has(p.id)).slice(0, 8);
  const freeOver = cart?.freeDeliveryOver;
  const remaining = cart && freeOver !== undefined ? freeOver - cart.subtotal : 0;
  const blocked = items.some((i) => i.stock !== undefined && i.stock < i.quantity);
  const count = cart?.itemCount ?? 0;

  const footer = cart && items.length > 0 && (
    <>
      {breakdown && (
        <Breakdown id="cart-breakdown">
          <dt>Cart total</dt><dd>{formatPrice(cart.subtotal)}</dd>
          <dt>Shipping {freeOver !== undefined && <small>(free above {formatPrice(freeOver)})</small>}</dt>
          <dd>{cart.shipping === 0 ? 'Free' : formatPrice(cart.shipping)}</dd>
          <dt>Total</dt><dd>{formatPrice(cart.total)}</dd>
        </Breakdown>
      )}
      <Bottom>
        <Total>
          <strong>{formatPrice(cart.total)}</strong>
          <button type="button" aria-expanded={breakdown} aria-controls="cart-breakdown" onClick={() => setBreakdown((b) => !b)}>
            Inclusive of all taxes <Icon name={breakdown ? 'chevronUp' : 'chevronDown'} size={16} />
          </button>
        </Total>
        <Button size="lg" disabled={blocked} title={blocked ? 'Fix the items marked in red first' : undefined} onClick={() => navigate(PATHS.checkout)}>
          Checkout
        </Button>
      </Bottom>
    </>
  );

  return (
    <SideDrawer open={drawerOpen} onClose={closeCart} title="Cart" subtitle={count > 0 ? `${count} ${count === 1 ? 'item' : 'items'}` : undefined} footer={footer || undefined}>
      {!cart && cartError ? (
        <LoadError title="We couldn't load your cart" error={cartError} onRetry={() => void refresh().catch(() => undefined)} />
      ) : items.length === 0 ? (
        <Empty>
          {addError && <Problem role="alert">{addError}</Problem>}
          <p>Your cart is currently empty</p>
          <Button onClick={() => navigate(PATHS.shop)}>Return to shop</Button>
        </Empty>
      ) : (
        <>
          {freeOver !== undefined && cart && cart.subtotal > 0 && (
            <FreeDelivery>
              <span>
                {remaining > 0 ? <>Add {formatPrice(remaining)} more to unlock <strong>free delivery</strong></> : <>You’ve unlocked <strong>free delivery</strong></>}
              </span>
              <ProgressBar value={(cart.subtotal / freeOver) * 100} label="Progress to free delivery" />
            </FreeDelivery>
          )}
          {(error || addError) && <Problem role="alert">{error ?? addError}</Problem>}
          <Lines>
            {items.map((item) => (
              <DrawerLine
                key={item.variantId}
                item={item}
                busy={busy === item.variantId || pending.has(item.variantId)}
                onQuantity={(q) => run(item.variantId, () => updateItem(item.variantId, q))}
                onRemove={() => run(item.variantId, () => removeItem(item.variantId))}
              />
            ))}
          </Lines>
        </>
      )}
      {recommended.length > 0 && (
        <Recommended aria-labelledby="cart-recommended">
          <h3 id="cart-recommended">{items.length ? 'Recommended products' : 'Popular right now'}</h3>
          <Rail label="Recommended products" perView={PER_VIEW}>
            {recommended.map((p) => <ProductCard key={p.id} product={p} />)}
          </Rail>
        </Recommended>
      )}
    </SideDrawer>
  );
}

interface LineProps {
  item: CartItem;
  busy: boolean;
  onQuantity: (q: number) => void;
  onRemove: () => void;
}

function DrawerLine({ item, busy, onQuantity, onRemove }: LineProps) {
  const href = PATHS.product(item.slug);
  const short = item.stock !== undefined && item.stock < item.quantity;
  return (
    <Line $busy={busy} aria-busy={busy}>
      <Thumb to={href} tabIndex={-1} aria-hidden>
        {item.imageUrl ? <img src={item.imageUrl} alt="" width={64} height={64} /> : <Icon name="sprout" size={28} strokeWidth={1.2} />}
      </Thumb>
      <Info>
        <Link to={href}>{item.name}</Link>
        {item.variantName && <small>{item.variantName}</small>}
      </Info>
      <Price>
        {formatPrice(item.unitPrice)}
        {item.compareAtPrice && item.compareAtPrice > item.unitPrice && <s>{formatPrice(item.compareAtPrice)}</s>}
      </Price>
      <Side>
        <QuantityInput
          compact
          itemName={item.name}
          value={item.quantity}
          disabled={busy}
          onChange={onQuantity}
          onRemove={onRemove}
          max={Math.max(1, Math.min(item.stock ?? MAX_CART_ITEM_QUANTITY, MAX_CART_ITEM_QUANTITY))}
        />
      </Side>
      {short && (
        <Warn role="alert">{item.stock === 0 ? 'Out of stock now: press − to remove it' : `Only ${item.stock} left: lower the quantity`}</Warn>
      )}
    </Line>
  );
}
