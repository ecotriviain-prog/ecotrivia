import { DeliveryPlan, estimateDelivery, formatDeliveryWindow, PIN_PATTERN } from '@ecotrivia/shared-utility';
import { Icon } from '@/components';
import { Estimate } from './DeliveryEstimate.style';

interface Props {
  plan: DeliveryPlan;
  /** PIN code typed in the delivery address. */
  pin: string;
}

/** "Estimated delivery Tue, 9 Dec – Fri, 12 Dec" once a full PIN is typed. */
export function DeliveryEstimate({ plan, pin }: Props) {
  const clean = pin.replace(/\s/g, '');
  const estimate = PIN_PATTERN.test(clean) ? estimateDelivery(plan, clean) : undefined;
  return (
    <Estimate aria-live="polite">
      <Icon name="truck" size={18} />
      {estimate ? (
        <span>
          Estimated delivery <strong>{formatDeliveryWindow(estimate)}</strong>
          <small>to {clean}, if you order now</small>
        </span>
      ) : (
        <span>Enter your 6-digit PIN code to see the delivery date</span>
      )}
    </Estimate>
  );
}
