import {
  formatPrice,
  ORDER_CANCEL_DETAILS_MAX,
  ORDER_CANCEL_REASONS,
  type Order,
  type OrderCancelReason,
} from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { Button, FormError, Icon, Modal, TextArea } from '@/components';
import { ordersApi } from '@/services';
import { Body, Foot, Head, Money, Reason, Reasons, Words } from './CancelOrderDialog.style';


interface Props {
  order: Order;
  onCancelled: (order: Order) => void;
  onClose: () => void;
}

/** "Cancel this order?": pick a reason, see what happens to the money, then confirm. */
export function CancelOrderDialog({ order, onCancelled, onClose }: Props) {
  const [reason, setReason] = useState<OrderCancelReason>();
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const paid = order.status === 'PAID' && order.paymentMethod !== 'COD';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reason) {
      setError('Please choose a reason.');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      onCancelled(await ordersApi.cancel(order.id, { reason, details: details.trim() || undefined }));
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={busy ? () => undefined : onClose} labelledBy="cancel-order-title" size="sm">
      <form onSubmit={submit}>
        <Head>
          <h2 id="cancel-order-title">Cancel this order?</h2>
          <p>Order #{order.id} · {formatPrice(order.total)}</p>
        </Head>
        <Body>
          <Reasons>
            <legend>Why are you cancelling?</legend>
            {ORDER_CANCEL_REASONS.map((r) => (
              <Reason key={r.id} $on={reason === r.id}>
                <input type="radio" name="cancel-reason" value={r.id} checked={reason === r.id} onChange={() => { setReason(r.id); setError(undefined); }} />
                {r.label}
              </Reason>
            ))}
          </Reasons>
          {reason && (
            <Words>
              {reason === 'OTHER' ? 'Tell us a little more (optional)' : 'Anything else? (optional)'}
              <TextArea rows={2} maxLength={ORDER_CANCEL_DETAILS_MAX} value={details} onChange={(e) => setDetails(e.target.value)} />
            </Words>
          )}
          <Money>
            <Icon name={paid ? 'card' : 'check'} size={18} />
            <span>
              {paid ? (
                <>
                  <strong>{formatPrice(order.total)} will be refunded</strong> to the account you paid from within 5–7 working days.
                </>
              ) : (
                <><strong>Nothing to pay.</strong> This was cash on delivery, so nothing has been charged.</>
              )}
            </span>
          </Money>
          {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
        </Body>
        <Foot>
          <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>Keep order</Button>
          <Button type="submit" variant="danger" disabled={busy}>{busy ? 'Cancelling…' : 'Cancel order'}</Button>
        </Foot>
      </form>
    </Modal>
  );
}
