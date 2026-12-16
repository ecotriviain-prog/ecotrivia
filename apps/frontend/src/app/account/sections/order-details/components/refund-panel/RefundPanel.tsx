import { formatPrice, type OrderRefund } from '@ecotrivia/shared-utility';
import { Icon } from '@/components';
import { dayTime, REFUND_TO, shortDate } from '../../../../orderProgress';
import { Amount, Head, Panel, Pill, Reference, Step, Steps } from './RefundPanel.style';

/** A cancelled order's refund: how much, where to, started → refunded with dates, and its reference. */
export function RefundPanel({ refund }: { refund: OrderRefund }) {
  const done = refund.status === 'REFUNDED';
  return (
    <Panel aria-labelledby="refund-title">
      <Head>
        <Icon name="returns" size={22} />
        <h3 id="refund-title">Refund</h3>
        <Pill $done={done}>{done ? 'Refunded' : 'In progress'}</Pill>
      </Head>
      <Amount>
        <strong>{formatPrice(refund.amount)}</strong>
        <span>back to {REFUND_TO}</span>
      </Amount>
      <Steps>
        <Step $done>
          <span aria-hidden><Icon name="check" size={14} strokeWidth={2.4} /></span>
          <div>
            <strong>Refund started</strong>
            <small>{dayTime(refund.startedAt)}</small>
          </div>
        </Step>
        <Step $done={done}>
          <span aria-hidden>{done && <Icon name="check" size={14} strokeWidth={2.4} />}</span>
          <div>
            <strong>{done ? 'Money sent back' : 'Sending the money back'}</strong>
            <small>{done ? shortDate(refund.refundedAt ?? refund.startedAt) : 'Usually within 5–7 working days'}</small>
          </div>
        </Step>
      </Steps>
      <Reference>
        {done && <span>Your bank may take a few days to show it.</span>}
        {refund.reference && <span>Refund reference <code>{refund.reference}</code></span>}
      </Reference>
    </Panel>
  );
}
