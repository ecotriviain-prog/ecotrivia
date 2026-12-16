import { Fragment } from 'react';
import { Icon } from '@/components';
import { Dot, Line, Step, Steps } from './CheckoutSteps.style';

const STEPS = ['Contact & Delivery', 'Payment', 'Confirmation'] as const;

/**
 * Checkout progress: 1 Contact & Delivery → 2 Payment → 3 Confirmation.
 * `current` is the step being shown; earlier ones get a tick. Labels sit under the dots.
 */
export function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <Steps aria-label="Checkout progress">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const state = n < current ? 'done' : n === current ? 'current' : 'next';
        return (
          <Fragment key={label}>
            {i > 0 && <Line $done={n <= current} aria-hidden />}
            <Step $state={state} aria-current={state === 'current' ? 'step' : undefined}>
              <Dot $state={state}>{state === 'done' ? <Icon name="check" size={14} strokeWidth={2.6} /> : n}</Dot>
              <span>{label}</span>
            </Step>
          </Fragment>
        );
      })}
    </Steps>
  );
}
