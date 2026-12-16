import { formatPrice, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, UNPAID_ORDER_MINUTES } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTheme } from 'styled-components';
import { Badge, Button, Container, Heading, Icon, LoadError, Text } from '@/components';
import { useAuth } from '@/context';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { ordersApi } from '@/services';
import { Skeleton } from '@/components/skeleton';
import { payForOrder } from './payForOrder';
import { Actions, CheckMark, PayProblem, Receipt, ReceiptSkeleton, Wrapper } from './OrderSuccessPage.style';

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

  if (loading) {
    return (
      <Container role="status" aria-label="Loading your order">
        <Wrapper aria-hidden>
          <Skeleton $width="80px" $height="80px" />
          <Skeleton $width="min(100%, 420px)" $height="40px" />
          <Skeleton $width="min(100%, 320px)" $height="20px" />
          <ReceiptSkeleton $height="230px" />
        </Wrapper>
      </Container>
    );
  }
  if (error || !order) return <Container><LoadError title="We couldn't load this order" error={error} onRetry={retry} /></Container>;

  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);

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

  const heading = order.awaitingPayment
    ? 'Complete your payment'
    : order.status === 'CANCELLED' ? 'This order was cancelled' : 'Thank you for your order!';
  const subtext = order.awaitingPayment
    ? `Your order is saved. Pay within ${UNPAID_ORDER_MINUTES} minutes of placing it, or it will be cancelled.`
    : order.status === 'CANCELLED' ? 'Any money taken for it will be refunded.' : `A confirmation has been sent to ${order.email}.`;

  return (
    <Container>
      <Wrapper>
        <CheckMark $muted={order.awaitingPayment || order.status === 'CANCELLED'}>
          <Icon name={order.awaitingPayment ? 'lock' : order.status === 'CANCELLED' ? 'close' : 'check'} size={40} strokeWidth={2} />
        </CheckMark>
        <Heading level={1} variant="displaySm">{heading}</Heading>
        <Text variant="bodyLg" tone="secondary">{subtext}</Text>
        {order.awaitingPayment && payError && <PayProblem role="alert"><Icon name="alert" size={18} /> {payError}</PayProblem>}
        <Receipt>
          <div><dt>Order number</dt><dd>{order.id}</dd></div>
          <div><dt>Items</dt><dd>{itemCount}</dd></div>
          <div><dt>Payment</dt><dd>{PAYMENT_METHOD_LABEL[order.paymentMethod]}</dd></div>
          <div><dt>Status</dt><dd><Badge>{order.awaitingPayment ? 'Awaiting payment' : ORDER_STATUS_LABEL[order.status]}</Badge></dd></div>
          {order.discount > 0 && (
            <div><dt>Coupon {order.couponCode}</dt><dd>You saved {formatPrice(order.discount)}</dd></div>
          )}
          {order.giftMessage && <div><dt>Gift message</dt><dd>Packed with your order</dd></div>}
          <div><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </Receipt>
        <Actions>
          {order.awaitingPayment && (
            <Button onClick={() => void payNow()} disabled={paying}>
              {paying ? 'Waiting for payment…' : `Pay now · ${formatPrice(order.total)}`}
            </Button>
          )}
          <Button {...(order.awaitingPayment && { variant: 'outlined' as const })} endIcon="arrowRight" onClick={() => navigate(PATHS.shop)}>Continue shopping</Button>
          {user && <Button variant="outlined" onClick={() => navigate(PATHS.account)}>View my orders</Button>}
        </Actions>
      </Wrapper>
    </Container>
  );
}
