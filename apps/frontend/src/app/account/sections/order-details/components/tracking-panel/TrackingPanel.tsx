import type { Order } from '@ecotrivia/shared-utility';
import { DECOR, Icon } from '@/components';
import { OrderTracker } from '../../../../components/order-tracker';
import { cancelledAt, dayTime, refundLine, stageOf } from '../../../../orderProgress';
import { Cancelled, Intro, Panel } from './TrackingPanel.style';

const LINE: Record<ReturnType<typeof stageOf>, string> = {
  payment: 'Waiting for your payment',
  placed: 'We’ve got your order',
  confirmed: 'We’re getting it ready',
  shipped: 'Your order is on the way!',
  delivered: 'Delivered. Enjoy your plants!',
  cancelled: 'This order was cancelled',
};

/** A green band with a real leaf, "Order Tracking", and the steps with the date and time of each. */
export function TrackingPanel({ order }: { order: Order }) {
  const stage = stageOf(order);
  const cancelDay = cancelledAt(order);
  return (
    <Panel aria-labelledby="tracking-title">
      <img src={DECOR.leaf} alt="" aria-hidden width={72} height={46} />
      <Intro>
        <h3 id="tracking-title">Order Tracking</h3>
        <p>{LINE[stage]}</p>
      </Intro>
      {stage === 'cancelled' ? (
        <Cancelled>
          <Icon name="close" size={18} />
          <span>
            Cancelled{cancelDay ? ` on ${dayTime(cancelDay)}` : ''}.
            {/* With a refund, the Refund panel below tells the story. */}
            {!order.refund && refundLine(order) && ` ${refundLine(order)}`}
          </span>
        </Cancelled>
      ) : (
        <OrderTracker order={order} withTime />
      )}
    </Panel>
  );
}
