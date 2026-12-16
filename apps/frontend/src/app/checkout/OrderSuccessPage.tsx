import type { Cart, Order } from '@ecotrivia/shared-utility';
import { formatPrice, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, UNPAID_ORDER_MINUTES } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTheme } from 'styled-components';
import { Button, Container, GardenCorners, GardenGround, Icon, LoadError } from '@/components';
import { useAuth } from '@/context';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { ordersApi } from '@/services';
import { Skeleton } from '@/components/skeleton';
import { SuccessArt } from './components/checkout-art';
import { CheckoutSteps } from './components/checkout-steps';
import { CheckoutSummary } from './components/checkout-summary';
import { payForOrder } from './payForOrder';
import {
  Actions, Card, CardHead, Details, Hero, NumberRow, PayProblem, Quiet, ReceiptSkeleton, Sent, Wrapper,
} from './OrderSuccessPage.style';

/** The order's lines and totals in the shape the checkout summary reads, so both pages look alike. */
const asCart = (order: Order): Cart => ({
  id: order.id,
  items: order.items,
  itemCount: order.items.reduce((n, i) => n + i.quantity, 0),
  subtotal: order.subtotal,
  shipping: order.shipping,
  // The summary takes the coupon off this itself.
  total: order.total + order.discount,
  updatedAt: order.createdAt,
});

export function OrderSuccessPage() {
  const { orderId = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: order, loading, error, retry } = useAsync(() => ordersApi.byId(orderId), [orderId]);
  const theme = useTheme();
  // Set by checkout when the payment window was closed or a try failed.
  const fromCheckout = (useLocation().state as { paymentError?: string } | null)?.paymentError;
  const [payError, setPayError] = useState<string | undefined>(fromCheckout);
  const [paying, setPaying] = useState(false);
  const [copied, setCopied] = useState(false);

  if (loading) {
    return (
      <Container role="status" aria-label="Loading your order">
        <Wrapper aria-hidden>
          <Skeleton $width="120px" $height="110px" />
          <Skeleton $width="min(100%, 420px)" $height="40px" />
          <ReceiptSkeleton $height="120px" />
          <ReceiptSkeleton $height="260px" />
        </Wrapper>
      </Container>
    );
  }
  if (error || !order) return <Container><LoadError title="We couldn't load this order" error={error} onRetry={retry} /></Container>;

  const cancelled = order.status === 'CANCELLED';
  const placed = !order.awaitingPayment && !cancelled;

  const payNow = async () => {
    setPaying(true);
    setPayError(undefined);
    try {
      const res = await payForOrder(order.id, order.paymentMethod, theme.colors.primary);
      if (res.paid) retry();
      else setPayError(res.error ?? 'Payment not completed.');
    } catch (err) {
      setPayError((err as Error).message);
    }
    setPaying(false);
  };

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the number is still on screen to copy by hand.
    }
  };

  const heading = order.awaitingPayment ? 'Complete your payment' : cancelled ? 'This order was cancelled' : 'Order Placed Successfully!';
  const subtext = order.awaitingPayment
    ? `Your order is saved. Pay within ${UNPAID_ORDER_MINUTES} minutes of placing it, or it will be cancelled.`
    : cancelled ? 'Any money taken for it will be refunded.' : 'Thank you for shopping with EcoTrivia 🌿';
  const paidOnline = order.paymentMethod !== 'COD' && placed;

  return (
    <>
      {/* Below the shop's full header. */}
      <GardenCorners top={170} />
      <Container>
        <Wrapper>
          <CheckoutSteps current={order.awaitingPayment ? 2 : 3} />

          <Hero>
            {placed ? <SuccessArt size={170} /> : (
              <Quiet><Icon name={order.awaitingPayment ? 'lock' : 'close'} size={40} strokeWidth={2} /></Quiet>
            )}
            <h1>{heading}</h1>
            <p>{subtext}</p>
          </Hero>

          {order.awaitingPayment && payError && <PayProblem role="alert"><Icon name="alert" size={18} /> {payError}</PayProblem>}

          <Card>
            <NumberRow>
              <span>
                <small>Order number</small>
                <strong>#{order.id}</strong>
              </span>
              <button type="button" onClick={() => void copyNumber()} aria-label="Copy order number">
                <Icon name={copied ? 'check' : 'copy'} size={18} />
                <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </NumberRow>
            {placed && (
              <Sent>
                <Icon name="mail" size={20} />
                <span>A confirmation has been sent to <strong>{order.email}</strong></span>
              </Sent>
            )}
          </Card>

          <Card>
            <CardHead>Order summary</CardHead>
            <CheckoutSummary
              cart={asCart(order)}
              coupon={order.discount > 0 ? { code: order.couponCode ?? 'Coupon', label: '', discount: order.discount } : undefined}
            />
            <Details>
              <dt>Payment</dt><dd>{PAYMENT_METHOD_LABEL[order.paymentMethod]}</dd>
              <dt>Status</dt><dd>{order.awaitingPayment ? 'Awaiting payment' : ORDER_STATUS_LABEL[order.status]}</dd>
              {order.giftMessage && <><dt>Gift message</dt><dd>Packed with your order</dd></>}
              {paidOnline && <><dt><strong>Total paid</strong></dt><dd><strong>{formatPrice(order.total)}</strong></dd></>}
            </Details>
          </Card>

          <Actions>
            {order.awaitingPayment && (
              <Button startIcon="lock" onClick={() => void payNow()} disabled={paying}>
                {paying ? 'Waiting for payment…' : `Pay now · ${formatPrice(order.total)}`}
              </Button>
            )}
            <Button
              {...(order.awaitingPayment && { variant: 'outlined' as const })}
              startIcon="bag"
              endIcon="arrowRight"
              onClick={() => navigate(PATHS.shop)}
            >
              Continue Shopping
            </Button>
            <Button variant="outlined" startIcon="home" onClick={() => navigate(PATHS.home)}>Go to Homepage</Button>
            {user && <Button variant="ghost" onClick={() => navigate(PATHS.account)}>View my orders</Button>}
          </Actions>

        </Wrapper>
      </Container>
      <GardenGround>Together for<br />a Greener Tomorrow</GardenGround>
    </>
  );
}
