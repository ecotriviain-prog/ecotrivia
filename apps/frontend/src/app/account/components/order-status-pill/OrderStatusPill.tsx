import type { Order } from '@ecotrivia/shared-utility';
import { STAGE_LABEL, stageOf } from '../../orderProgress';
import { Pill } from './OrderStatusPill.style';

/** The order's status as a rounded pill: green when delivered, amber while it needs payment, red when cancelled. */
export function OrderStatusPill({ order }: { order: Pick<Order, 'status' | 'awaitingPayment'> }) {
  const stage = stageOf(order);
  return <Pill $stage={stage}>{STAGE_LABEL[stage]}</Pill>;
}
