import { ORDER_STATUS_LABEL, type OrderStatus } from '@ecotrivia/shared-utility';
import { formatPrice } from '@ecotrivia/shared-utility';
import { Link, useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/skeleton';
import { Badge, BadgeTone, Button, Container, Heading, LoadError, StatusMessage, Text } from '@/components';
import { useAuth } from '@/context';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { ordersApi } from '@/services';
import { Avatar, Meta, OrderId, OrderList, OrderRow, Profile, ReviewLinks, Total, Wrapper } from './AccountPage.style';

const STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  PENDING: 'tertiary',
  PAID: 'primary',
  SHIPPED: 'secondary',
  DELIVERED: 'primary',
  CANCELLED: 'error',
};

export function AccountPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: orders, loading, error, retry } = useAsync(ordersApi.mine, []);

  return (
    <Container>
      <Wrapper>
        <Profile>
          <Avatar aria-hidden>{user?.name.charAt(0).toUpperCase()}</Avatar>
          <div>
            <Heading level={1} variant="headlineLg">{user?.name}</Heading>
            <Text tone="muted">{user?.email}</Text>
          </div>
        </Profile>

        <section>
          <Heading level={2} variant="headlineSm">Order history</Heading>
          {loading && (
            <OrderList role="status" aria-label="Loading your orders">
              {[0, 1, 2].map((i) => (
                <OrderRow key={i} aria-hidden>
                  <OrderId><Skeleton $width="min(100%, 260px)" $height="18px" /><Skeleton $width="90px" /></OrderId>
                  <Skeleton $width="60px" />
                  <Skeleton $width="70px" $height="18px" />
                  <Skeleton $width="80px" $height="24px" />
                </OrderRow>
              ))}
            </OrderList>
          )}
          {error && <LoadError title="We couldn't load your orders" error={error} onRetry={retry} />}
          {orders?.length === 0 && (
            <StatusMessage
              icon="package"
              title="No orders yet"
              action={<Button onClick={() => navigate(PATHS.shop)}>Start shopping</Button>}
            >
              When you place an order, it will show up here.
            </StatusMessage>
          )}
        </section>

        {!!orders?.length && (
          <OrderList>
            {orders.map((o) => (
              <OrderRow key={o.id}>
                <OrderId>
                  <strong>{o.id}</strong>
                  <span>{new Date(o.createdAt).toLocaleDateString()}</span>
                  {o.trackingNumber && <span>Shipped with {[o.courier, o.trackingNumber].filter(Boolean).join(' · ')}</span>}
                </OrderId>
                <Meta>{o.items.reduce((n, i) => n + i.quantity, 0)} items</Meta>
                <Total>{formatPrice(o.total)}</Total>
                <Badge $tone={STATUS_TONE[o.status]}>{o.status === 'PENDING' ? 'Placed' : ORDER_STATUS_LABEL[o.status]}</Badge>
                {o.status === 'DELIVERED' && (
                  <ReviewLinks aria-label={`Review the items in order ${o.id}`}>
                    <span>How was it?</span>
                    {[...new Map(o.items.map((i) => [i.slug, i])).values()].map((i) => (
                      <Link key={i.slug} to={`${PATHS.product(i.slug)}?review=1#reviews`}>Review {i.name}</Link>
                    ))}
                  </ReviewLinks>
                )}
              </OrderRow>
            ))}
          </OrderList>
        )}
      </Wrapper>
    </Container>
  );
}
