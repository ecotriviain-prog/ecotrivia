import { canShopperCancel, formatPrice, type Order } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Icon } from '@/components';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { CancelOrderDialog } from '../../../../components/cancel-order-dialog';
import { OrderStatusPill } from '../../../../components/order-status-pill';
import { OrderTracker } from '../../../../components/order-tracker';
import { cancelledAt, refundLine, shortDate } from '../../../../orderProgress';
import { useBuyAgain } from '../../../../useBuyAgain';
import { Actions, Card, Facts, Head, Note, Notice, Photo, Summary, Title, Total } from './OrderCard.style';

/** One order on My Orders: photo, number and date, total and status, the tracker, and what can be done next. */
export function OrderCard({ order, onChange }: { order: Order; onChange: (order: Order) => void }) {
  const navigate = useNavigate();
  const [cancelling, setCancelling] = useState(false);
  const { buyAgain, adding, error: addError } = useBuyAgain(order);

  const first = order.items[0];
  const units = order.items.reduce((n, i) => n + i.quantity, 0);
  const others = order.items.length - 1;
  const products = [...new Map(order.items.map((i) => [i.slug, i])).values()];
  const cancelled = order.status === 'CANCELLED';
  const delivered = order.status === 'DELIVERED';
  const cancelDay = cancelledAt(order);
  // A delivered order still inside a return or plant-damage window gets a shortcut to the form.
  const settings = useStoreSettings();
  const deliveredAt = order.timeline?.find((e) => e.status === 'DELIVERED')?.at;
  const windowDays = Math.max(settings?.returnsDays ?? 0, settings?.guaranteeDays ?? 0);
  const canReturn = delivered && !!deliveredAt && windowDays > 0 && Date.now() < new Date(deliveredAt).getTime() + windowDays * 86_400_000;

  return (
    <Card aria-labelledby={`order-${order.id}`}>
      <Head>
        <Photo>
          {first?.imageUrl ? <img src={first.imageUrl} alt="" width={96} height={96} loading="lazy" /> : <Icon name="sprout" size={30} strokeWidth={1.3} />}
          {others > 0 && <span>+{others}</span>}
        </Photo>
        <Summary>
          <Title id={`order-${order.id}`}>Order #{order.id}</Title>
          <Facts>
            <span>{shortDate(order.createdAt)}</span>
            <span>{units} {units === 1 ? 'item' : 'items'}</span>
          </Facts>
          {first && (
            <Note>
              {first.name}
              {others > 0 && ` and ${others} more`}
            </Note>
          )}
        </Summary>
        <Total>
          <span>Total</span>
          <strong>{formatPrice(order.total)}</strong>
        </Total>
        <OrderStatusPill order={order} />
      </Head>

      {cancelled ? (
        <Notice $tone="error">
          <Icon name="close" size={16} />
          {cancelDay ? `Cancelled on ${shortDate(cancelDay)}.` : 'This order was cancelled.'}
          {refundLine(order) && ` ${refundLine(order)}`}
        </Notice>
      ) : (
        <OrderTracker order={order} />
      )}

      {order.awaitingPayment && (
        <Notice $tone="warning">
          <Icon name="alert" size={16} />
          We haven’t received the payment yet. Pay now to confirm this order, or it will be cancelled.
        </Notice>
      )}
      {order.status === 'SHIPPED' && order.trackingNumber && (
        <Notice $tone="info">
          <Icon name="truck" size={16} />
          On its way with {[order.courier, order.trackingNumber].filter(Boolean).join(' · tracking ')}
        </Notice>
      )}

      <Actions>
        {order.awaitingPayment && (
          <Button startIcon="lock" size="sm" onClick={() => navigate(PATHS.orderSuccess(order.id))}>
            Pay now · {formatPrice(order.total)}
          </Button>
        )}
        <Button variant="outlined" size="sm" endIcon="arrowRight" onClick={() => navigate(PATHS.accountOrder(order.id))}>
          View details
        </Button>
        {!order.awaitingPayment && (
          <Button variant="secondary" size="sm" startIcon="bag" onClick={() => void buyAgain()} disabled={adding}>
            {adding ? 'Adding…' : 'Buy again'}
          </Button>
        )}
        {canShopperCancel(order) && (
          <Button variant="ghost" size="sm" startIcon="close" onClick={() => setCancelling(true)}>
            Cancel order
          </Button>
        )}
        {canReturn && (
          <Button variant="ghost" size="sm" startIcon="returns" onClick={() => navigate(`${PATHS.accountOrder(order.id)}?return=1`)}>
            Return or report a problem
          </Button>
        )}
        {delivered && products.length === 1 && (
          <Button variant="ghost" size="sm" startIcon="star" onClick={() => navigate(`${PATHS.product(products[0].slug)}?review=1#reviews`)}>
            Write a review
          </Button>
        )}
      </Actions>
      {delivered && products.length > 1 && (
        <Notice $tone="info" as="p">
          <Icon name="star" size={16} />
          <span>
            How was it? Review{' '}
            {products.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && (i === products.length - 1 ? ' or ' : ', ')}
                <Link to={`${PATHS.product(p.slug)}?review=1#reviews`}>{p.name}</Link>
              </span>
            ))}
          </span>
        </Notice>
      )}
      {addError && <Notice $tone="error" role="alert"><Icon name="alert" size={16} />{addError}</Notice>}
      {cancelling && <CancelOrderDialog order={order} onCancelled={onChange} onClose={() => setCancelling(false)} />}
    </Card>
  );
}
