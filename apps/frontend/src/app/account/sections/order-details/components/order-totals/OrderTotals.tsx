import { formatPrice, type Order } from '@ecotrivia/shared-utility';
import { Icon, type IconName } from '@/components';
import { paymentInfo } from '../../paymentInfo';
import { Box, Payment, Row, Rows, TotalRow } from './OrderTotals.style';

const METHOD_ICON: Record<Order['paymentMethod'], IconName> = { COD: 'cash', UPI: 'mobile', CARD: 'card', NETBANKING: 'bank', WALLET: 'wallet' };

/** Order Summary: subtotal, delivery, discount, the total (paid or to pay), and how it was paid. */
export function OrderTotals({ order }: { order: Order }) {
  const units = order.items.reduce((n, i) => n + i.quantity, 0);
  const pay = paymentInfo(order);
  return (
    <Box aria-labelledby="order-summary-title">
      <h3 id="order-summary-title">Order Summary</h3>
      <Rows>
        <Row><dt>Subtotal ({units} {units === 1 ? 'item' : 'items'})</dt><dd>{formatPrice(order.subtotal)}</dd></Row>
        <Row><dt>Delivery</dt><dd>{order.shipping ? formatPrice(order.shipping) : 'Free'}</dd></Row>
        {order.discount > 0 && (
          <Row $saving><dt>Discount{order.couponCode && ` (${order.couponCode})`}</dt><dd>−{formatPrice(order.discount)}</dd></Row>
        )}
      </Rows>
      <TotalRow>
        <span>{pay.paid ? 'Total paid' : 'Order total'}</span>
        <strong>{formatPrice(order.total)}</strong>
      </TotalRow>
      <Payment>
        <Icon name={METHOD_ICON[order.paymentMethod]} size={22} />
        <div>
          <strong>{pay.method}</strong>
          <span>{pay.status}</span>
        </div>
      </Payment>
    </Box>
  );
}
