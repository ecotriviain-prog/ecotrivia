import { AdminOrder, formatPrice, ORDER_LIMITS, ORDER_NEXT_STATUS, ORDER_STATUS_LABEL, OrderStatus } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge, Button, Field, FormError, FormRow, Heading, Icon, Input, Loader, StatusMessage, TextArea } from '@/components';
import { PATHS } from '@/router/paths';
import { adminOrdersApi } from '@/services';
import { Bar, BarActions, BarTitle, Columns, Panel, PanelHead, SaveState, Stack } from '../products/ProductEditPage.style';
import { Hint } from '../shared/AdminUi.style';
import { Facts, Final, GiftCard, GiftHeading, LineMoney, LineName, Lines, LineThumb, NextSteps, Timeline, Totals } from './OrderDetailPage.style';
import { formatWhen, PAYMENT_LABEL, STATUS_TONE } from './orderFormat';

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

  useEffect(() => {
    let live = true;
    adminOrdersApi.get(id).then((o) => {
      if (!live) return;
      setOrder(o);
      setNote(o.adminNote ?? '');
    }).catch((err: Error) => live && setLoadError(err.message));
    return () => {
      live = false;
    };
  }, [id]);

  useEffect(() => {
    if (order) document.title = `${order.id} | Orders`;
  }, [order]);

  if (loadError) return <StatusMessage tone="error" title="Couldn't load the order">{loadError}</StatusMessage>;
  if (!order) return <Loader />;

  const next = ORDER_NEXT_STATUS[order.status];
  const a = order.shippingAddress;
  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);

  const apply = async (status: OrderStatus) => {
    if (status === 'CANCELLED' && !window.confirm(`Cancel ${order.id}? The ${itemCount} item${itemCount === 1 ? '' : 's'} go back into stock. This can't be undone.`)) return;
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
          <Panel aria-labelledby="o-next">
            <PanelHead>
              <h2 id="o-next">Next step</h2>
              {order.status === 'PENDING' && order.paymentMethod === 'COD' && <p>Cash on delivery: ship it now and mark it paid when the money arrives.</p>}
            </PanelHead>
            {next.length === 0 ? (
              <Final>{order.status === 'DELIVERED' ? 'Delivered. Nothing more to do.' : 'Cancelled. The stock was put back.'}</Final>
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
