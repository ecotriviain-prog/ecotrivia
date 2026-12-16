import { AdminReturn, formatPrice, RETURN_LIMITS, RETURN_STATUS_LABEL, ReturnAction, returnReason, returnSendsItemsBack } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { Badge, Button, Field, FormError, Icon, Input, TextArea } from '@/components';
import { adminReturnsApi } from '@/services';
import { Hint } from '../../../shared/AdminUi.style';
import { formatWhen, razorpayRefundUrl, RETURN_ACTION_LABEL, RETURN_TONE, returnAskedFor } from '../../orderFormat';
import { Actions, Card, CustomerWords, Facts, Head, History, Items, Photos, RefundError, TeamNote } from './ReturnReview.style';

/** What the team should do next, for a request with no buttons left (or before choosing). */
function nextHint(r: AdminReturn): string | undefined {
  if (r.status === 'REQUESTED') {
    return returnSendsItemsBack(r)
      ? 'Approve it and the customer is told to keep the items unused; you arrange the pickup or tell them where to send them.'
      : 'Live plants aren’t sent back. Check the photos, then approve or reject.';
  }
  if (r.status === 'APPROVED' && r.resolution === 'REPLACEMENT') return 'Send a replacement, then mark it sent. Add the courier and tracking number in the note.';
  if (r.status === 'APPROVED' && returnSendsItemsBack(r)) return 'Mark the items received once they’re back and checked.';
  if ((r.status === 'APPROVED' || r.status === 'RECEIVED') && r.resolution === 'REFUND') {
    return r.paidOnline
      ? `Refund ${formatPrice(r.refundAmount)} through Razorpay to the account they paid from. If Razorpay can’t, pay it yourself and mark it refunded by hand.`
      : `Send ${formatPrice(r.refundAmount)} to UPI ID ${r.refundUpi ?? '(ask the customer)'} from the shop’s UPI app, then mark it refunded with the transaction reference.`;
  }
  return undefined;
}

/** One return request on the order page: what was asked, the photos, its history, and the team's next step. */
export function ReturnReview({ request: r, focus, onChange }: { request: AdminReturn; focus?: boolean; onChange: (r: AdminReturn) => void }) {
  const [note, setNote] = useState('');
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState<ReturnAction>();
  const [error, setError] = useState<string>();
  const hint = nextHint(r);

  const act = async (action: ReturnAction) => {
    if (action === 'REJECT' && !note.trim()) {
      setError('Write a note telling the customer why it wasn’t accepted.');
      return;
    }
    if (action === 'REFUND_BY_HAND' && r.refundAmount > 0 && !reference.trim()) {
      setError('Add the UPI transaction reference of the refund you sent.');
      return;
    }
    if (action === 'REFUND' && !window.confirm(`Refund ${formatPrice(r.refundAmount)} to the customer through Razorpay?`)) return;
    setBusy(action);
    setError(undefined);
    try {
      const next = await adminReturnsApi.act(r.id, {
        action,
        note: note.trim() || undefined,
        ...(action === 'REFUND_BY_HAND' && { reference: reference.trim() || undefined }),
      });
      onChange(next);
      if (next.status !== r.status) {
        setNote('');
        setReference('');
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(undefined);
    }
  };

  return (
    <Card id={`return-${r.id}`} $focus={focus} aria-labelledby={`return-${r.id}-title`}>
      <Head>
        <div>
          <h3 id={`return-${r.id}-title`}>Request {r.id}</h3>
          <small>Sent {formatWhen(r.createdAt)}</small>
        </div>
        <Badge $tone={RETURN_TONE[r.status]}>{RETURN_STATUS_LABEL[r.status]}</Badge>
      </Head>

      <Facts>
        <div><dt>Reason</dt><dd>{returnReason(r.reason).label}</dd></div>
        <div><dt>Asked for</dt><dd>{returnAskedFor(r)}</dd></div>
        {r.resolution === 'REFUND' && <div><dt>Paid</dt><dd>{r.paidOnline ? 'Online (Razorpay)' : 'Cash on delivery'}</dd></div>}
        {r.refundUpi && <div><dt>Refund to UPI</dt><dd><code>{r.refundUpi}</code></dd></div>}
        {r.refund && (
          <div>
            <dt>Refund</dt>
            <dd>
              {formatPrice(r.refund.amount)} · {r.refund.method === 'BY_HAND' ? 'paid by hand' : r.refund.status === 'REFUNDED' ? 'refunded' : 'on its way'}
              {r.refund.reference && r.refund.reference !== '-' && (
                r.refund.method === 'RAZORPAY' ? (
                  <> · <a href={razorpayRefundUrl(r.refund.reference)} target="_blank" rel="noopener noreferrer">{r.refund.reference} <Icon name="external" size={12} /></a></>
                ) : <> · ref {r.refund.reference}</>
              )}
            </dd>
          </div>
        )}
      </Facts>
      {r.refundError && <RefundError role="status">Razorpay refund failed: {r.refundError}</RefundError>}

      <Items>
        {r.items.map((i) => (
          <li key={i.lineNo}>
            {i.imageUrl ? <img src={i.imageUrl} alt="" /> : <span />}
            <div>
              <strong>{i.name}</strong>
              <small>{[i.variantName, i.isPlant && 'Plant'].filter(Boolean).join(' · ')}</small>
            </div>
            <span>{i.quantity} × {formatPrice(i.unitPrice)}</span>
          </li>
        ))}
      </Items>

      {r.details && <CustomerWords><small>The customer wrote</small>“{r.details}”</CustomerWords>}

      {r.photos.length > 0 && (
        <Photos aria-label="Customer’s photos">
          {r.photos.map((p, n) => (
            <li key={p.id}>
              <a href={p.variants[p.variants.length - 1]?.url} target="_blank" rel="noopener noreferrer">
                <img src={p.variants[0]?.url} alt={`Customer’s photo ${n + 1} (opens full size)`} />
              </a>
            </li>
          ))}
        </Photos>
      )}

      {r.teamNote && <TeamNote><small>Your note to the customer</small>{r.teamNote}</TeamNote>}

      {r.actions.length > 0 && (
        <>
          <Field>
            <span>Note to the customer <Hint>({r.actions.includes('REJECT') ? 'needed to reject; ' : 'optional; '}shown on their order and emailed)</Hint></span>
            <TextArea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={RETURN_LIMITS.teamNoteMax}
              placeholder={r.actions.includes('REPLACED') ? 'e.g. Sent with Delhivery, tracking 1234567890' : r.actions.includes('REJECT') ? 'e.g. The photos show the plant settling in; it should recover in a week' : ''} />
          </Field>
          {r.actions.includes('REFUND_BY_HAND') && r.refundAmount > 0 && (
            <Field>
              <span>UPI transaction reference <Hint>(only when you refund by hand)</Hint></span>
              <Input value={reference} onChange={(e) => setReference(e.target.value)} maxLength={RETURN_LIMITS.referenceMax} placeholder="e.g. 412345678901" />
            </Field>
          )}
          {error && <FormError role="alert">{error}</FormError>}
          <Actions>
            {r.actions.map((a) => (
              <Button key={a} type="button" size="sm"
                variant={a === 'REJECT' || (a === 'REFUND_BY_HAND' && r.actions.includes('REFUND')) ? 'outlined' : 'primary'}
                startIcon={a === 'REJECT' ? 'close' : a === 'REPLACED' ? 'truck' : a === 'REFUND' || a === 'REFUND_BY_HAND' ? 'returns' : 'check'}
                onClick={() => act(a)} disabled={!!busy}>
                {busy === a ? 'Saving…' : a === 'REFUND' ? `Refund ${formatPrice(r.refundAmount)} through Razorpay` : RETURN_ACTION_LABEL[a]}
              </Button>
            ))}
          </Actions>
        </>
      )}
      {hint && <Hint>{hint}</Hint>}

      <History aria-label="History">
        {[...r.events].reverse().map((e, n) => (
          <li key={n}>
            <strong>{e.status === 'REQUESTED' ? 'Sent' : RETURN_STATUS_LABEL[e.status]}</strong>
            <small>{formatWhen(e.at)}{e.by ? ` · ${e.by === 'Customer' ? 'by the customer' : e.by}` : ''}</small>
            {e.note && <p>{e.note}</p>}
          </li>
        ))}
      </History>
    </Card>
  );
}
