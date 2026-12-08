import { formatPrice } from '@ecotrivia/shared-utility';
import { useNavigate, useParams } from 'react-router-dom';
import { Badge, Button, Container, Heading, Icon, LoadError, Text } from '@/components';
import { useAuth } from '@/context';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { ordersApi } from '@/services';
import { Skeleton } from '@/components/skeleton';
import { Actions, CheckMark, Receipt, ReceiptSkeleton, Wrapper } from './OrderSuccessPage.style';

export function OrderSuccessPage() {
  const { orderId = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: order, loading, error, retry } = useAsync(() => ordersApi.byId(orderId), [orderId]);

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

  return (
    <Container>
      <Wrapper>
        <CheckMark><Icon name="check" size={40} strokeWidth={2} /></CheckMark>
        <Heading level={1} variant="displaySm">Thank you for your order!</Heading>
        <Text variant="bodyLg" tone="secondary">A confirmation has been sent to {order.email}.</Text>
        <Receipt>
          <div><dt>Order number</dt><dd>{order.id}</dd></div>
          <div><dt>Items</dt><dd>{itemCount}</dd></div>
          <div><dt>Payment</dt><dd>{order.paymentMethod}</dd></div>
          <div><dt>Status</dt><dd><Badge>{order.status}</Badge></dd></div>
          {order.discount > 0 && (
            <div><dt>Coupon {order.couponCode}</dt><dd>You saved {formatPrice(order.discount)}</dd></div>
          )}
          {order.giftMessage && <div><dt>Gift message</dt><dd>Packed with your order</dd></div>}
          <div><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </Receipt>
        <Actions>
          <Button endIcon="arrowRight" onClick={() => navigate(PATHS.shop)}>Continue shopping</Button>
          {user && <Button variant="outlined" onClick={() => navigate(PATHS.account)}>View my orders</Button>}
        </Actions>
      </Wrapper>
    </Container>
  );
}
