import { AdminOrder, AdminReturn, formatPrice, ORDER_LIMITS, ORDER_NEXT_STATUS, ORDER_STATUS_LABEL, OrderStatus } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Badge, Button, Field, FormError, FormRow, Heading, Icon, Input, Loader, StatusMessage, TextArea } from '@/components';
import { PATHS } from '@/router/paths';
import { adminOrdersApi, adminReturnsApi } from '@/services';
import { ReturnReview } from './components/return-review';
import { Bar, BarActions, BarTitle, Columns, Panel, PanelHead, SaveState, Stack } from '../products/ProductEditPage.style';
import { Hint } from '../shared/AdminUi.style';
import { Facts, Final, GiftCard, GiftHeading, LineMoney, LineName, Lines, LineThumb, NextSteps, RefundError, RefundList, Timeline, Totals } from './OrderDetailPage.style';
import { formatWhen, PAYMENT_LABEL, razorpayRefundUrl, REFUND_STATUS_LABEL, REFUND_STATUS_TONE, STATUS_TONE } from './orderFormat';

/** What each next-step button says. */
const ACTION: Record<OrderStatus, string> = {
  PENDING: '',
  PAID: 'Mark as paid',
  SHIPPED: 'Mark as shipped',
  DELIVERED: 'Mark as delivered',
  CANCELLED: 'Cancel order',
};

/** /admin/orders/:id — everything about one order, and moving it along. */
export function OrderDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const [order, setOrder] = useState<AdminOrder>();
  const [loadError, setLoadError] = useState<string>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  // The step being prepared (shipping asks for courier + tracking first).
  const [step, setStep] = useState<OrderStatus>();
  const [stepNote, setStepNote] = useState('');
  const [courier, setCourier] = useState('');
  const [tracking, setTracking] = useState('');
  const [note, setNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [returns, setReturns] = useState<AdminReturn[]>([]);
  const { hash } = useLocation();
  const focusReturn = hash.startsWith('#return-') ? hash.slice('#return-'.length) : undefined;

  useEffect(() => {
    let live = true;
    adminOrdersApi.get(id).then((o) => {
      if (!live) return;
      setOrder(o);
      setNote(o.adminNote ?? '');
    }).catch((err: Error) => live && setLoadError(err.message));
    adminReturnsApi.forOrder(id).then((r) => live && setReturns(r)).catch(() => undefined);
    return () => {
      live = false;
    };
  }, [id]);

  // Opened from the returns list or an email: bring that request into view once it has loaded.
  useEffect(() => {
    if (order && focusReturn && returns.some((r) => r.id === focusReturn)) {
      document.getElementById(`return-${focusReturn}`)?.scrollIntoView({ block: 'start' });
    }
  }, [order, returns, focusReturn]);

  useEffect(() => {
    if (order) document.title = `${order.id} | Orders`;
  }, [order]);

  if (loadError) return <StatusMessage tone="error" title="Couldn't load the order">{loadError}</StatusMessage>;
  if (!order) return <Loader />;

  const next = ORDER_NEXT_STATUS[order.status];
  const a = order.shippingAddress;
  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);

  const apply = async (status: OrderStatus) => {
    const paidOnline = order.status === 'PAID' && order.paymentMethod !== 'COD';
    if (
      status === 'CANCELLED' &&
      !window.confirm(
        `Cancel ${order.id}? The ${itemCount} ${itemCount === 1 ? 'item goes' : 'items go'} back into stock` +
          `${paidOnline ? ` and ${formatPrice(order.total)} is refunded to the customer through Razorpay` : ''}. This can't be undone.`,
      )
    ) return;
    setBusy(true);
    setError(undefined);
    try {
      const o = await adminOrdersApi.setStatus(order.id, {
        status,
        note: stepNote.trim() || undefined,
        ...(status === 'SHIPPED' && { courier: courier.trim() || undefined, trackingNumber: tracking.trim() || undefined }),
      });
      setOrder(o);
      setStep(undefined);
      setStepNote('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const refundNow = async () => {
    if (!window.confirm(`Refund ${formatPrice(order.refundable)} to the customer through Razorpay?`)) return;
    setBusy(true);
    setError(undefined);
    try {
      setOrder(await adminOrdersApi.refund(order.id));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const saveNote = async () => {
    setBusy(true);
    setError(undefined);
    try {
      setOrder(await adminOrdersApi.saveNote(order.id, note.trim()));
      setNoteSaved(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack style={{ maxWidth: 1180 }}>
      <Bar>
        <BarTitle>
          <Link to={PATHS.adminOrders}><Icon name="chevronLeft" size={16} /> Orders</Link>
          <Heading level={1} variant="headlineMd">Order {order.id}</Heading>
        </BarTitle>
        <BarActions>
          <span>{formatWhen(order.createdAt)}</span>
          <Badge $tone={STATUS_TONE[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Badge>
        </BarActions>
      </Bar>

      {error && <FormError role="alert">{error}</FormError>}

      <Columns>
        <Stack>
          <Panel aria-labelledby="o-items">
            <PanelHead><h2 id="o-items">{itemCount} item{itemCount === 1 ? '' : 's'}</h2></PanelHead>
            <Lines>
              {order.items.map((i, n) => (
                <li key={n}>
                  <LineThumb>{i.imageUrl && <img src={i.imageUrl} alt="" />}</LineThumb>
                  <LineName>
                    {i.productId ? <Link to={PATHS.adminProduct(i.productId)}>{i.name}</Link> : <strong>{i.name}</strong>}
                    <small>{[i.variantName, i.sku && `SKU ${i.sku}`].filter(Boolean).join(' · ') || ' '}</small>
                  </LineName>
                  <LineMoney>
                    {i.quantity} × {formatPrice(i.unitPrice)}
                    <strong>{formatPrice(i.unitPrice * i.quantity)}</strong>
                  </LineMoney>
                </li>
              ))}
            </Lines>
            <Totals>
              <dt>Items</dt><dd>{formatPrice(order.subtotal)}</dd>
              {order.discount > 0 && <><dt>Coupon {order.couponCode}</dt><dd>−{formatPrice(order.discount)}</dd></>}
              <dt>Delivery</dt><dd>{order.shipping ? formatPrice(order.shipping) : 'Free'}</dd>
              <dt>Total</dt><dd>{formatPrice(order.total)}</dd>
            </Totals>
          </Panel>

          {returns.length > 0 && (
            <Panel aria-labelledby="o-returns">
              <PanelHead>
                <h2 id="o-returns">Returns ({returns.length})</h2>
                <p>Your note on each step is shown to the customer and emailed to them.</p>
              </PanelHead>
              {returns.map((r) => (
                <ReturnReview key={r.id} request={r} focus={r.id === focusReturn}
                  onChange={(next) => {
                    setReturns((list) => list.map((x) => (x.id === next.id ? next : x)));
                    // A refund shows in the order's Refund panel and history too.
                    if (next.status === 'REFUNDED' || next.refundError) adminOrdersApi.get(order.id).then(setOrder).catch(() => undefined);
                  }} />
              ))}
            </Panel>
          )}

          <Panel aria-labelledby="o-history">
            <PanelHead><h2 id="o-history">History</h2></PanelHead>
            <Timeline>
              {[...order.events].reverse().map((e, n) => (
                <li key={n}>
                  <strong>{e.status === 'PENDING' ? 'Order placed' : ORDER_STATUS_LABEL[e.status]}</strong>
                  <small>{formatWhen(e.at)}{e.by ? ` · ${e.by}` : e.status === 'PENDING' ? ' · by the shopper' : ''}</small>
                  {e.note && <p>{e.note}</p>}
                </li>
              ))}
            </Timeline>
          </Panel>
        </Stack>

        <Stack>
          {order.giftMessage && (
            <Panel aria-labelledby="o-gift">
              <PanelHead>
                <GiftHeading id="o-gift"><Icon name="gift" size={18} /> Gift: pack this message</GiftHeading>
                <p>Write or print it and put it in the box.</p>
              </PanelHead>
              <GiftCard>{order.giftMessage}</GiftCard>
            </Panel>
          )}
          {(order.refunds.length > 0 || order.refundable > 0) && (
            <Panel aria-labelledby="o-refund">
              <PanelHead>
                <h2 id="o-refund">Refund</h2>
                {order.refundable > 0 ? (
                  <p>{formatPrice(order.refundable)} paid online hasn’t been refunded yet.</p>
                ) : order.status === 'CANCELLED' ? (
                  <p>Sent back through Razorpay automatically when the order was cancelled.</p>
                ) : (
                  <p>Refunds for returns, sent back through Razorpay (see Returns).</p>
                )}
              </PanelHead>
              {order.refunds.length > 0 && (
                <RefundList>
                  {order.refunds.map((r, n) => (
                    <li key={n}>
                      <div>
                        <strong>{formatPrice(r.amount)}</strong>
                        <Badge $tone={REFUND_STATUS_TONE[r.status]}>{REFUND_STATUS_LABEL[r.status]}</Badge>
                      </div>
                      <small>
                        Started {formatWhen(r.startedAt)}
                        {r.processedAt && ` · refunded ${formatWhen(r.processedAt)}`}
                      </small>
                      {r.returnId && <small>For return <a href={`#return-${r.returnId}`}>{r.returnId}</a></small>}
                      {r.reference && (
                        <small>
                          <a href={razorpayRefundUrl(r.reference)} target="_blank" rel="noopener noreferrer">
                            {r.reference} <Icon name="external" size={12} />
                          </a>
                        </small>
                      )}
                      {r.status === 'FAILED' && r.error && <RefundError>{r.error}</RefundError>}
                    </li>
                  ))}
                </RefundList>
              )}
              {order.refundable > 0 && (
                <>
                  <NextSteps>
                    <Button type="button" startIcon="returns" onClick={refundNow} disabled={busy}>
                      {busy ? 'Refunding…' : `Refund ${formatPrice(order.refundable)} now`}
                    </Button>
                  </NextSteps>
                  <Hint>Already refunded it in the Razorpay dashboard? This finds that refund and records it instead.</Hint>
                </>
              )}
            </Panel>
          )}

          <Panel aria-labelledby="o-next">
            <PanelHead>
              <h2 id="o-next">Next step</h2>
              {order.status === 'PENDING' && order.paymentMethod === 'COD' && <p>Cash on delivery: ship it now and mark it paid when the money arrives.</p>}
            </PanelHead>
            {next.length === 0 ? (
              <Final>{order.status === 'DELIVERED' ? 'Delivered. Nothing more to do.' : `Cancelled. The stock was put back${order.refundable > 0 ? ', but the payment still needs a refund (see Refund).' : order.refunds.length ? ' and the payment refunded.' : '.'}`}</Final>
            ) : step ? (
              <>
                {step === 'SHIPPED' && (
                  <FormRow>
                    <Field>
                      Courier
                      <Input value={courier} onChange={(e) => setCourier(e.target.value)} maxLength={ORDER_LIMITS.courierMax} placeholder="Delhivery" />
                    </Field>
                    <Field>
                      Tracking no.
                      <Input value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={ORDER_LIMITS.trackingMax} />
                    </Field>
                  </FormRow>
                )}
                <Field>
                  <span>Note <Hint>(optional · in the history)</Hint></span>
                  <TextArea value={stepNote} onChange={(e) => setStepNote(e.target.value)} rows={2} maxLength={ORDER_LIMITS.noteMax}
                    placeholder={step === 'CANCELLED' ? 'Why it was cancelled' : ''} />
                </Field>
                {step === 'SHIPPED' && <Hint>The shopper sees the courier and tracking number on their order.</Hint>}
                <NextSteps>
                  <Button type="button" variant={step === 'CANCELLED' ? 'danger' : 'primary'} onClick={() => apply(step)} disabled={busy}>
                    {busy ? 'Saving…' : ACTION[step]}
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => setStep(undefined)} disabled={busy}>Back</Button>
                </NextSteps>
              </>
            ) : (
              <NextSteps>
                {next.map((s) => (
                  <Button key={s} type="button" variant={s === 'CANCELLED' ? 'outlined' : 'primary'} startIcon={s === 'SHIPPED' ? 'truck' : s === 'CANCELLED' ? 'close' : 'check'}
                    onClick={() => setStep(s)} disabled={busy}>
                    {ACTION[s]}
                  </Button>
                ))}
              </NextSteps>
            )}
            {order.status !== 'PENDING' && order.trackingNumber && (
              <Facts>
                <div><dt>Shipped with</dt><dd>{[order.courier, order.trackingNumber].filter(Boolean).join(' · ')}</dd></div>
              </Facts>
            )}
          </Panel>

          <Panel aria-labelledby="o-customer">
            <PanelHead><h2 id="o-customer">Customer</h2></PanelHead>
            <Facts>
              <div>
                <dt>Deliver to</dt>
                <dd>{[a.fullName, a.line1, a.line2, `${a.city}, ${a.state} ${a.postalCode}`, a.country].filter(Boolean).join('\n')}</dd>
              </div>
              <div><dt>Phone</dt><dd><a href={`tel:${a.phone.replace(/\s+/g, '')}`}>{a.phone}</a></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${order.email}`}>{order.email}</a>{order.hasAccount ? '' : ' (guest)'}</dd></div>
              <div><dt>Payment</dt><dd>{PAYMENT_LABEL[order.paymentMethod]}</dd></div>
            </Facts>
          </Panel>

          <Panel aria-labelledby="o-note">
            <PanelHead>
              <h2 id="o-note">Private note</h2>
              <p>Only admins see this.</p>
            </PanelHead>
            <TextArea value={note} onChange={(e) => { setNote(e.target.value); setNoteSaved(false); }} rows={3} maxLength={ORDER_LIMITS.noteMax}
              aria-label="Private note" placeholder="e.g. Called the customer, will deliver Saturday" />
            <NextSteps>
              <Button type="button" variant="outlined" size="sm" onClick={saveNote} disabled={busy || note.trim() === (order.adminNote ?? '')}>Save note</Button>
              {noteSaved && <SaveState $tone="ok" role="status">Saved</SaveState>}
            </NextSteps>
          </Panel>
        </Stack>
      </Columns>
    </Stack>
  );
}
