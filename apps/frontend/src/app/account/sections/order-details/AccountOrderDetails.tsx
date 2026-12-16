import { canShopperCancel, formatPrice, type Order } from '@ecotrivia/shared-utility';
import { useState, type ReactNode } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button, Icon, LoadError, StatusMessage } from '@/components';
import { Skeleton } from '@/components/skeleton';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { HttpError, ordersApi } from '@/services';
import { CancelOrderDialog } from '../../components/cancel-order-dialog';
import { SectionHead } from '../../components/section-head';
import { useBuyAgain } from '../../useBuyAgain';
import { InfoCard } from './components/info-card';
import { OrderIdCard } from './components/order-id-card';
import { OrderItems } from './components/order-items';
import { OrderReceipt } from './components/order-receipt';
import { OrderTotals } from './components/order-totals';
import { RefundPanel } from './components/refund-panel';
import { ReturnsPanel } from './components/returns-panel';
import { TrackingPanel } from './components/tracking-panel';
import { Actions, Aside, BackLink, Cards, Columns, HeadSide, Notice } from './AccountOrderDetails.style';

/** One order in full: tracking with times, items, totals and payment, address, receipt, and what to do next. */
export function AccountOrderDetails() {
  const { orderId = '' } = useParams();
  const navigate = useNavigate();
  const { data: order, loading, error, retry } = useAsync(() => ordersApi.byId(orderId), [orderId]);

  const back = (
    <BackLink to={PATHS.accountOrders}>
      <Icon name="arrowLeft" size={16} /> Back to My Orders
    </BackLink>
  );

  if (loading) {
    return (
      <div role="status" aria-label="Loading your order">
        {back}
        <Skeleton $width="260px" $height="36px" />
        <Skeleton $width="100%" $height="120px" />
      </div>
    );
  }
  if (error || !order) {
    const missing = error instanceof HttpError && (error.status === 404 || error.status === 403);
    return (
      <>
        {back}
        {missing ? (
          <StatusMessage icon="package" title="We couldn’t find this order" action={<Button onClick={() => navigate(PATHS.accountOrders)}>See my orders</Button>}>
            It may belong to another account. Check the order number, or look in My Orders.
          </StatusMessage>
        ) : (
          <LoadError title="We couldn't load this order" error={error} onRetry={retry} />
        )}
      </>
    );
  }
  return <Details order={order} back={back} />;
}

function Details({ order: loaded, back }: { order: Order; back: ReactNode }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // After a cancel here, the page shows the order as it is now.
  const [order, setOrder] = useState(loaded);
  const [cancelling, setCancelling] = useState(false);
  const [justCancelled, setJustCancelled] = useState(false);
  const { buyAgain, adding, error: addError } = useBuyAgain(order);
  const a = order.shippingAddress;

  return (
    <>
      {back}
      <SectionHead
        title="Order Details"
        sub="Here’s your order information and tracking status."
        action={
          <HeadSide>
            <OrderIdCard order={order} />
            <Button variant="outlined" startIcon="download" onClick={() => window.print()}>Download receipt</Button>
          </HeadSide>
        }
      />

      {justCancelled && (
        <Notice $tone="success" role="status">
          <Icon name="check" size={18} />
          <span>
            Your order is cancelled and we’ve emailed you a confirmation.
            {order.refund && ' Your refund has been started: see below.'}
          </span>
        </Notice>
      )}

      <TrackingPanel order={order} />
      {order.refund && <RefundPanel refund={order.refund} />}

      {order.awaitingPayment && (
        <Notice role="note">
          <Icon name="alert" size={18} />
          <span>We haven’t received the payment yet. Pay now to confirm your order, or it will be cancelled.</span>
          <Button startIcon="lock" onClick={() => navigate(PATHS.orderSuccess(order.id))}>Pay now · {formatPrice(order.total)}</Button>
        </Notice>
      )}

      {order.status === 'DELIVERED' && <ReturnsPanel orderId={order.id} autoOpen={params.get('return') === '1'} />}

      <Columns>
        <OrderItems order={order} />
        <OrderTotals order={order} />
      </Columns>

      <Cards>
        <InfoCard icon="pin" title="Delivery address">
          <p>
            <strong>{a.fullName}</strong><br />
            {a.line1}{a.line2 && `, ${a.line2}`}<br />
            {a.city}, {a.state} – {a.postalCode}
          </p>
        </InfoCard>
        <InfoCard icon="phone" title="Contact details">
          <p>
            <strong>{a.phone}</strong><br />
            {order.email}
          </p>
        </InfoCard>
        {order.trackingNumber && (
          <InfoCard icon="truck" title="Shipment">
            <p>
              {order.courier && <><strong>{order.courier}</strong><br /></>}
              Tracking number {order.trackingNumber}
            </p>
          </InfoCard>
        )}
        {order.giftMessage && (
          <InfoCard icon="gift" title="Gift message">
            <blockquote>“{order.giftMessage}”</blockquote>
          </InfoCard>
        )}
      </Cards>

      {addError && <Notice $tone="error" role="alert"><Icon name="alert" size={18} /><span>{addError}</span></Notice>}
      <Actions>
        <Button variant="outlined" startIcon="arrowLeft" onClick={() => navigate(PATHS.accountOrders)}>Back to My Orders</Button>
        {canShopperCancel(order) && (
          <Button variant="ghost" startIcon="close" onClick={() => setCancelling(true)}>Cancel order</Button>
        )}
        {!order.awaitingPayment && (
          <Button startIcon="cart" onClick={() => void buyAgain()} disabled={adding}>{adding ? 'Adding…' : 'Buy again'}</Button>
        )}
      </Actions>
      {order.status === 'SHIPPED' && (
        <Aside>This order has shipped, so it can no longer be cancelled. Need help with it? Contact us and we’ll sort it out.</Aside>
      )}
      {cancelling && (
        <CancelOrderDialog
          order={order}
          onCancelled={(o) => { setOrder(o); setJustCancelled(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          onClose={() => setCancelling(false)}
        />
      )}

      <OrderReceipt order={order} />
    </>
  );
}
