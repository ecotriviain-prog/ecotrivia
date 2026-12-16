import type { Order } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { Icon } from '@/components';
import { OrderStatusPill } from '../../../../components/order-status-pill';
import { shortDate } from '../../../../orderProgress';
import { Card, CopyButton, Line } from './OrderIdCard.style';

/** Order number (with a copy button), the day it was placed, how many items, and its status. */
export function OrderIdCard({ order }: { order: Order }) {
  const [copied, setCopied] = useState(false);
  const units = order.items.reduce((n, i) => n + i.quantity, 0);
  const copy = async () => {
    await navigator.clipboard?.writeText(order.id).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <Card>
      <Line>
        <strong>Order ID: {order.id}</strong>
        <CopyButton type="button" onClick={() => void copy()} aria-label={copied ? 'Order ID copied' : 'Copy order ID'}>
          <Icon name={copied ? 'check' : 'copy'} size={16} />
        </CopyButton>
      </Line>
      <Line>
        <span>Placed on {shortDate(order.createdAt)} · {units} {units === 1 ? 'item' : 'items'}</span>
        <OrderStatusPill order={order} />
      </Line>
    </Card>
  );
}
