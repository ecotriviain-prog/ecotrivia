import type { Order } from '@ecotrivia/shared-utility';
import { Icon, type IconName } from '@/components';
import { dayMonth, dayTime, trackerSteps } from '../../orderProgress';
import { Dot, Step, Steps } from './OrderTracker.style';

const ICONS: IconName[] = ['check', 'package', 'truck', 'home'];

interface Props {
  order: Pick<Order, 'status' | 'createdAt' | 'timeline'>;
  /** Show the time of day too (the order details page). */
  withTime?: boolean;
}

/** Placed → Confirmed → Shipped → Delivered, with the day (or day and time) each step happened. */
export function OrderTracker({ order, withTime }: Props) {
  const when = withTime ? dayTime : dayMonth;
  const steps = trackerSteps(order);
  const current = steps.filter((s) => s.done).length - 1;
  return (
    <Steps aria-label="Order progress">
      {steps.map((s, i) => (
        <Step key={s.label} $done={s.done} $lineDone={i < current} aria-current={i === current ? 'step' : undefined}>
          <Dot $done={s.done}>
            <Icon name={s.done ? (i === current ? ICONS[i] : 'check') : ICONS[i]} size={16} strokeWidth={2.2} />
          </Dot>
          <strong>{s.label}</strong>
          <span>{s.done ? (s.at ? when(s.at) : 'Done') : 'Pending'}</span>
        </Step>
      ))}
    </Steps>
  );
}
