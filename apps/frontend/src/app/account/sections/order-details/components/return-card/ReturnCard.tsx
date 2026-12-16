import { formatPrice, RETURN_STATUS_LABEL, returnReason, type ReturnRequest, type ReturnStatus } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { Button, FormError } from '@/components';
import { returnsApi } from '@/services';
import { shortDate } from '../../../../orderProgress';
import { Card, Facts, Head, Items, Photos, Pill, TeamNote } from './ReturnCard.style';

/** What happens next, in the shopper's words, for each status. */
const NEXT: Record<ReturnStatus, (r: ReturnRequest) => string> = {
  REQUESTED: (r) =>
    r.items.every((i) => i.isPlant)
      ? 'We’re looking at your photos and will reply within 1–2 working days. No need to send the plant back.'
      : 'We’ll reply within 1–2 working days. Keep the items unused and in their original packing.',
  APPROVED: (r) =>
    r.resolution === 'REPLACEMENT'
      ? 'Approved: your replacement is being prepared.'
      : r.items.every((i) => i.isPlant)
        ? `Approved: we’ll send your refund of ${formatPrice(r.refundAmount)} shortly.`
        : 'Approved: we’ll tell you how to send the items back. The refund follows once they reach us.',
  REJECTED: () => 'We couldn’t accept this request.',
  RECEIVED: (r) => `The items are back with us: we’ll send your refund of ${formatPrice(r.refundAmount)} shortly.`,
  REFUNDED: (r) => {
    const amount = formatPrice(r.refund?.amount ?? r.refundAmount);
    if (!r.refund) return 'Done: there was nothing left to refund after the return fee.';
    if (r.refund.method === 'BY_HAND') return `${amount} has been sent${r.refundUpi ? ` to your UPI ID ${r.refundUpi}` : ' to you'}.`;
    return r.refund.status === 'REFUNDED'
      ? `${amount} has been refunded to the account you paid from.`
      : `Your refund of ${amount} is on its way to the account you paid from. Banks take 5–7 working days.`;
  },
  REPLACED: () => 'Your replacement has been sent.',
  WITHDRAWN: () => 'You withdrew this request.',
};

const TONE: Record<ReturnStatus, 'wait' | 'good' | 'bad' | 'off'> = {
  REQUESTED: 'wait', APPROVED: 'good', RECEIVED: 'good', REFUNDED: 'good', REPLACED: 'good', REJECTED: 'bad', WITHDRAWN: 'off',
};

/** One return request: status, items, reason, what comes back, photos, the team's note; withdraw while waiting. */
export function ReturnCard({ request: r, onChange }: { request: ReturnRequest; onChange: (r: ReturnRequest) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const withdraw = async () => {
    if (!window.confirm('Withdraw this request? You can send a new one while the return window is open.')) return;
    setBusy(true);
    setError(undefined);
    try {
      onChange(await returnsApi.withdraw(r.id));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card aria-labelledby={`return-${r.id}`}>
      <Head>
        <div>
          <h4 id={`return-${r.id}`}>Request {r.id}</h4>
          <small>Sent {shortDate(r.createdAt)}</small>
        </div>
        <Pill $tone={TONE[r.status]}>{RETURN_STATUS_LABEL[r.status]}</Pill>
      </Head>
      <p>{NEXT[r.status](r)}</p>
      {r.teamNote && <TeamNote><strong>From our team:</strong> {r.teamNote}</TeamNote>}
      <Items>
        {r.items.map((i) => (
          <li key={i.lineNo}>{i.name}{i.variantName && ` · ${i.variantName}`} <span>× {i.quantity}</span></li>
        ))}
      </Items>
      <Facts>
        <div><dt>Reason</dt><dd>{returnReason(r.reason).label}</dd></div>
        <div>
          <dt>You asked for</dt>
          <dd>
            {r.resolution === 'REPLACEMENT' ? 'A replacement' : `Refund of ${formatPrice(r.refundAmount)}`}
            {r.fee > 0 && ` (after the ${formatPrice(r.fee)} return fee)`}
          </dd>
        </div>
        {r.refundUpi && <div><dt>Refund to</dt><dd>UPI {r.refundUpi}</dd></div>}
        {r.refund?.reference && r.refund.reference !== '-' && <div><dt>Refund reference</dt><dd>{r.refund.reference}</dd></div>}
      </Facts>
      {r.photos.length > 0 && (
        <Photos>
          {r.photos.map((p, n) => (
            <li key={p.id}>
              <a href={p.variants[p.variants.length - 1]?.url} target="_blank" rel="noopener noreferrer">
                <img src={p.variants[0]?.url} alt={`Photo ${n + 1}`} loading="lazy" />
              </a>
            </li>
          ))}
        </Photos>
      )}
      {r.status === 'REQUESTED' && (
        <Button variant="ghost" size="sm" startIcon="close" onClick={withdraw} disabled={busy}>{busy ? 'Withdrawing…' : 'Withdraw request'}</Button>
      )}
      {error && <FormError role="alert">{error}</FormError>}
    </Card>
  );
}
