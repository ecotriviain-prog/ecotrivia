import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Container, FormError, Heading, Loader, StatusMessage } from '@/components';
import { useCart } from '@/context';
import { PATHS } from '@/router/paths';
import { ErrorSlot, Layout, Lines } from './CartPage.style';
import { CartLine } from './components/cart-line';
import { OrderSummary } from './components/order-summary';

export function CartPage() {
  const { cart, updateItem, removeItem } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState<string>();

  const run = (action: Promise<void>) => {
    setError(undefined);
    action.catch((e: Error) => setError(e.message));
  };

  if (!cart) return <Loader />;
  if (cart.items.length === 0)
    return (
      <StatusMessage
        icon="cart"
        title="Your cart is empty"
        action={<Button endIcon="arrowRight" onClick={() => navigate(PATHS.shop)}>Start shopping</Button>}
      >
        Find something lovely for your garden.
      </StatusMessage>
    );

  return (
    <Container>
      <Layout>
        <Heading level={1} variant="displaySm">Your cart</Heading>
        <div>
          <Lines>
            {cart.items.map((item) => (
              <CartLine
                key={item.variantId}
                item={item}
                onQuantityChange={(q) => run(updateItem(item.variantId, q))}
                onRemove={() => run(removeItem(item.variantId))}
              />
            ))}
          </Lines>
          {error && <ErrorSlot><FormError role="alert">{error}</FormError></ErrorSlot>}
        </div>
        <OrderSummary totals={cart}>
          <Button size="lg" fullWidth endIcon="arrowRight" onClick={() => navigate(PATHS.checkout)}>Checkout</Button>
          <Button variant="outlined" fullWidth onClick={() => navigate(PATHS.shop)}>Continue shopping</Button>
        </OrderSummary>
      </Layout>
    </Container>
  );
}
