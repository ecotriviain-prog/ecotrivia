import {
  AdminStoreSettings,
  cleanSupport,
  DeliveryPlan,
  estimateDelivery,
  formatDeliveryDay,
  formatPhone,
  formatDeliveryWindow,
  GIFT_NOTE_MAX,
  parsePrefixes,
  PIN_PATTERN,
  SETTINGS_LIMITS as L,
  settingsProblems,
  StoreSettingsInput,
} from '@ecotrivia/shared-utility';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { Badge, Button, Field, FormError, Heading, Input, Loader, Select, StatusMessage, Switch, Text } from '@/components';
import { invalidateStoreSettings } from '@/hooks/useStoreSettings';
import { adminSettingsApi } from '@/services';
import { formatWhen } from '../orders/orderFormat';
import { Panel, PanelHead } from '../products/ProductEditPage.style';
import { Hint, PageHeader, SegmentButton, Segmented, Wrapper } from '../shared/AdminUi.style';
import { Inline, Offer, OfferHead, Points, Problems, SaveBar, Try, ZoneTable } from './StoreSettingsPage.style';

/** Form values as typed (numbers as text, PIN beginnings as one string per zone). */
interface Draft {
  giftNotes: boolean;
  fee: string;
  freeOn: boolean;
  freeOver: string;
  estimateOn: boolean;
  dispatchDays: string;
  cutoffHour: number;
  shipDays: number[];
  zones: { label: string; prefixes: string; minDays: string; maxDays: string }[];
  rest: { minDays: string; maxDays: string };
  returnsOn: boolean;
  returnsDays: string;
  returnFee: string;
  guaranteeOn: boolean;
  guaranteeDays: string;
  whatsapp: string;
  phone: string;
  email: string;
  hours: string;
}

const WEEK = [1, 2, 3, 4, 5, 6, 0];
const DAY_NAME = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const hourLabel = (h: number) => (h === 0 ? '12 midnight' : h === 12 ? '12 noon' : h < 12 ? `${h} am` : `${h - 12} pm`);

const toDraft = (s: AdminStoreSettings): Draft => ({
  giftNotes: s.giftNotes,
  fee: String(s.delivery.fee),
  freeOn: s.delivery.freeOver !== undefined,
  freeOver: String(s.delivery.freeOver ?? 999),
  estimateOn: s.estimateOn,
  dispatchDays: String(s.plan.dispatchDays),
  cutoffHour: s.plan.cutoffHour,
  shipDays: s.plan.shipDays,
  zones: s.plan.zones.map((z) => ({ label: z.label, prefixes: z.prefixes.join(', '), minDays: String(z.minDays), maxDays: String(z.maxDays) })),
  rest: { minDays: String(s.plan.rest.minDays), maxDays: String(s.plan.rest.maxDays) },
  returnsOn: s.returnsDays !== null,
  returnsDays: String(s.returnsDays ?? 7),
  returnFee: String(s.returnFee),
  guaranteeOn: s.guaranteeDays !== null,
  guaranteeDays: String(s.guaranteeDays ?? 2),
  whatsapp: s.support.whatsapp ?? '',
  phone: s.support.phone ?? '',
  email: s.support.email ?? '',
  hours: s.support.hours ?? '',
});

const n = (text: string) => (text.trim() === '' ? NaN : Number(text));

const fromDraft = (d: Draft): StoreSettingsInput => {
  const plan: DeliveryPlan = {
    dispatchDays: n(d.dispatchDays),
    cutoffHour: d.cutoffHour,
    shipDays: d.shipDays,
    zones: d.zones.map((z) => ({ label: z.label.trim(), prefixes: parsePrefixes(z.prefixes), minDays: n(z.minDays), maxDays: n(z.maxDays) })),
    rest: { minDays: n(d.rest.minDays), maxDays: n(d.rest.maxDays) },
  };
  return {
    giftNotes: d.giftNotes,
    delivery: { fee: n(d.fee), ...(d.freeOn && { freeOver: n(d.freeOver) }) },
    estimateOn: d.estimateOn,
    plan,
    returnsDays: d.returnsOn ? n(d.returnsDays) : null,
    guaranteeDays: d.guaranteeOn ? n(d.guaranteeDays) : null,
    returnFee: n(d.returnFee),
    support: cleanSupport({ whatsapp: d.whatsapp, phone: d.phone, email: d.email, hours: d.hours }),
  };
};

/**
 * Promises the store makes to shoppers. Everything starts off: turn something on only
 * when the team will really do it for every order.
 */
export function StoreSettingsPage() {
  const [saved, setSaved] = useState<AdminStoreSettings>();
  const [draft, setDraft] = useState<Draft>();
  const [loadError, setLoadError] = useState<string>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [tryPin, setTryPin] = useState('');

  useEffect(() => {
    adminSettingsApi.get().then((s) => {
      setSaved(s);
      setDraft(toDraft(s));
    }, (err: Error) => setLoadError(err.message));
  }, []);

  const input = useMemo(() => (draft ? fromDraft(draft) : undefined), [draft]);
  const problems = useMemo(() => (input ? settingsProblems(input) : []), [input]);
  const dirty = !!saved && !!draft && JSON.stringify(toDraft(saved)) !== JSON.stringify(draft);

  const set = (change: Partial<Draft>) => {
    setDraft((d) => d && { ...d, ...change });
    setJustSaved(false);
  };
  const setZone = (i: number, change: Partial<Draft['zones'][number]>) =>
    set({ zones: draft!.zones.map((z, k) => (k === i ? { ...z, ...change } : z)) });

  const save = async () => {
    if (!input || problems.length) return;
    setBusy(true);
    setError(undefined);
    try {
      const s = await adminSettingsApi.update(input);
      setSaved(s);
      setDraft(toDraft(s));
      setJustSaved(true);
      invalidateStoreSettings();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const tried = input && !problems.length && PIN_PATTERN.test(tryPin) ? estimateDelivery(input.plan, tryPin) : undefined;

  const onOff = (on: boolean) => <Badge $tone={on ? 'primary' : 'neutral'}>{on ? 'On' : 'Off'}</Badge>;
  const head = (id: string, title: string, intro: ReactNode, on: boolean, toggle: (v: boolean) => void, label: string) => (
    <OfferHead>
      <PanelHead>
        <h2 id={id}>{title}</h2>
        <p>{intro}</p>
      </PanelHead>
      <Offer>
        {onOff(on)}
        <Switch checked={on} onChange={toggle} aria-label={on ? `Turn ${label} off` : `Turn ${label} on`} />
      </Offer>
    </OfferHead>
  );

  return (
    <Wrapper style={{ maxWidth: 900 }}>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Store settings</Heading>
          <Text tone="secondary">
            What the store promises shoppers. Promises start off: turn one on only when the team will keep it for
            every order. Changes reach the store when you save.
          </Text>
        </div>
      </PageHeader>

      {loadError && <StatusMessage tone="error" title="Couldn't load settings">{loadError}</StatusMessage>}
      {!draft && !loadError && <Loader />}

      {draft && saved && (
        <>
          <Panel aria-labelledby="s-charges">
            <PanelHead>
              <h2 id="s-charges">Delivery charges</h2>
              <p>Charged on the items before any coupon. Shown in the cart and at checkout.</p>
            </PanelHead>
            <Inline>
              <Field>
                <span>Delivery fee <Hint>(₹, 0 = always free)</Hint></span>
                <Input type="number" min={0} max={L.feeMax} step={1} value={draft.fee} onChange={(e) => set({ fee: e.target.value })} />
              </Field>
              <Field as="div">
                <Switch checked={draft.freeOn} onChange={(freeOn) => set({ freeOn })} label="Free delivery on bigger orders" />
                {draft.freeOn && (
                  <Input type="number" min={1} max={L.freeOverMax} step={1} value={draft.freeOver} aria-label="Free delivery from (₹ of items)"
                    onChange={(e) => set({ freeOver: e.target.value })} />
                )}
                <Hint>{draft.freeOn ? 'Items worth this much (₹) or more ship free. Shown on product pages, the home page and the footer.' : 'Every order pays the fee.'}</Hint>
              </Field>
            </Inline>
          </Panel>

          <Panel aria-labelledby="s-estimate">
            {head('s-estimate', 'Delivery estimate', 'Checkout shows “Estimated delivery Tue, 9 Dec – Fri, 12 Dec” from the PIN code in the address. The home page shows your dispatch time.', draft.estimateOn, (estimateOn) => set({ estimateOn }), 'delivery estimate')}
            <Inline>
              <Field>
                <span>Dispatch within <Hint>(working days, 0 = same day)</Hint></span>
                <Input type="number" min={0} max={L.dispatchDaysMax} value={draft.dispatchDays} onChange={(e) => set({ dispatchDays: e.target.value })} />
              </Field>
              <Field>
                <span>Orders after this count from the next day <Hint>(India time)</Hint></span>
                <Select value={draft.cutoffHour} onChange={(e) => set({ cutoffHour: Number(e.target.value) })}>
                  {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{hourLabel(h)}</option>)}
                </Select>
              </Field>
            </Inline>
            <Field as="div">
              <span>Days you dispatch</span>
              <Segmented role="group" aria-label="Days you dispatch">
                {WEEK.map((d) => (
                  <SegmentButton key={d} type="button" aria-pressed={draft.shipDays.includes(d)}
                    onClick={() => set({ shipDays: draft.shipDays.includes(d) ? draft.shipDays.filter((x) => x !== d) : [...draft.shipDays, d] })}>
                    {DAY_NAME[d]}
                  </SegmentButton>
                ))}
              </Segmented>
            </Field>

            <ZoneTable>
              <thead>
                <tr><th>Zone</th><th>PIN codes starting with</th><th>Days after dispatch</th></tr>
              </thead>
              <tbody>
                {draft.zones.map((z, i) => (
                  <tr key={i}>
                    <td><Input value={z.label} maxLength={L.zoneLabelMax} aria-label={`Zone ${i + 1} name`} onChange={(e) => setZone(i, { label: e.target.value })} /></td>
                    <td>
                      <Input value={z.prefixes} aria-label={`${z.label || `Zone ${i + 1}`}: PIN beginnings`} placeholder={i === 0 ? 'e.g. 560, 561, 562' : 'e.g. 56, 57, 58, 59'}
                        onChange={(e) => setZone(i, { prefixes: e.target.value })} />
                    </td>
                    <td>
                      <Inline $tight>
                        <Input type="number" min={1} max={L.travelDaysMax} value={z.minDays} aria-label={`${z.label}: fewest days`} onChange={(e) => setZone(i, { minDays: e.target.value })} />
                        <span>to</span>
                        <Input type="number" min={1} max={L.travelDaysMax} value={z.maxDays} aria-label={`${z.label}: most days`} onChange={(e) => setZone(i, { maxDays: e.target.value })} />
                      </Inline>
                    </td>
                  </tr>
                ))}
                <tr>
                  <td><strong>Rest of India</strong></td>
                  <td><Hint>Every other PIN code</Hint></td>
                  <td>
                    <Inline $tight>
                      <Input type="number" min={1} max={L.travelDaysMax} value={draft.rest.minDays} aria-label="Rest of India: fewest days" onChange={(e) => set({ rest: { ...draft.rest, minDays: e.target.value } })} />
                      <span>to</span>
                      <Input type="number" min={1} max={L.travelDaysMax} value={draft.rest.maxDays} aria-label="Rest of India: most days" onChange={(e) => set({ rest: { ...draft.rest, maxDays: e.target.value } })} />
                    </Inline>
                  </td>
                </tr>
              </tbody>
            </ZoneTable>
            <Hint>
              A PIN code’s first digits pick the zone: 560 covers 560001–560999. When two match, the longer one wins, so “Your
              city” can be 560 inside a “Nearby” of 56. Delivery windows ending on a Sunday move to Monday.
            </Hint>
            <Try>
              <Field>
                Try a PIN code
                <Input value={tryPin} inputMode="numeric" maxLength={6} placeholder="560001" onChange={(e) => setTryPin(e.target.value.replace(/\D/g, ''))} />
              </Field>
              <p aria-live="polite">
                {tried
                  ? <>Ordered now: <strong>{tried.zone}</strong>, dispatched {formatDeliveryDay(tried.dispatchOn)}, delivered <strong>{formatDeliveryWindow(tried)}</strong></>
                  : 'Type a 6-digit PIN to see what a shopper there would be told.'}
              </p>
            </Try>
          </Panel>

          <Panel aria-labelledby="s-returns">
            {head('s-returns', 'Returns', 'Shown on every product page and the home page.', draft.returnsOn, (returnsOn) => set({ returnsOn }), 'returns')}
            {draft.returnsOn && (
              <Inline>
                <Field>
                  <span>Returns accepted within <Hint>(days of delivery)</Hint></span>
                  <Input type="number" min={1} max={L.returnsDaysMax} value={draft.returnsDays} onChange={(e) => set({ returnsDays: e.target.value })} />
                </Field>
                <Field>
                  <span>Return fee <Hint>(₹, change-of-mind returns only)</Hint></span>
                  <Input type="number" min={0} max={L.returnFeeMax} value={draft.returnFee} onChange={(e) => set({ returnFee: e.target.value })} />
                </Field>
              </Inline>
            )}
            <Points>
              <li>Shoppers see: “Returns accepted within {draft.returnsDays || '…'} days of delivery”.</li>
              <li>Live plants are never sent back: damaged or dead plants are reported under the plant guarantee below.</li>
              <li>The return fee is taken off the refund when a shopper changed their mind (damaged or wrong items are free; 0 = always free).</li>
              <li>You approve or reject every request in Orders → Returns.</li>
              <li>Turn it on only when you can collect returns and refund them.</li>
            </Points>
          </Panel>

          <Panel aria-labelledby="s-guarantee">
            {head('s-guarantee', 'Healthy plant guarantee', 'Shown on plant product pages and the home page.', draft.guaranteeOn, (guaranteeOn) => set({ guaranteeOn }), 'plant guarantee')}
            {draft.guaranteeOn && (
              <Inline>
                <Field>
                  <span>Shoppers report damage within <Hint>(days of delivery)</Hint></span>
                  <Input type="number" min={1} max={L.guaranteeDaysMax} value={draft.guaranteeDays} onChange={(e) => set({ guaranteeDays: e.target.value })} />
                </Field>
              </Inline>
            )}
            <Points>
              <li>Shoppers see: “Arrived damaged? Tell us within {draft.guaranteeDays || '…'} days of delivery for a free replacement”.</li>
              <li>You send a new plant at no cost when a plant arrives damaged.</li>
            </Points>
          </Panel>

          <Panel aria-labelledby="s-gift">
            {head('s-gift', 'Gift notes', 'Shoppers can tick “This order is a gift” at checkout and write a message.', draft.giftNotes, (giftNotes) => set({ giftNotes }), 'gift notes')}
            <Points>
              <li>The message (up to {GIFT_NOTE_MAX} characters) shows on the order, and gift orders are marked “Gift” in the orders list.</li>
              <li>Your team writes or prints it and packs it in the box. It is free for the shopper.</li>
            </Points>
          </Panel>

          <Panel aria-labelledby="s-support">
            <PanelHead>
              <h2 id="s-support">Support contact</h2>
              <p>
                Product pages show a “Need help?” banner with these buttons. Leave a field empty to hide its button; with all
                three empty, the banner is hidden.
              </p>
            </PanelHead>
            <Inline>
              <Field>
                <span>WhatsApp number <Hint>(10-digit mobile)</Hint></span>
                <Input type="tel" inputMode="tel" value={draft.whatsapp} placeholder="98765 43210" maxLength={20} onChange={(e) => set({ whatsapp: e.target.value })} />
              </Field>
              <Field>
                <span>Phone <Hint>(with area code)</Hint></span>
                <Input type="tel" inputMode="tel" value={draft.phone} placeholder="080 1234 5678" maxLength={20} onChange={(e) => set({ phone: e.target.value })} />
              </Field>
            </Inline>
            <Inline>
              <Field>
                Email
                <Input type="email" value={draft.email} placeholder="help@yourstore.in" maxLength={L.supportEmailMax} onChange={(e) => set({ email: e.target.value })} />
              </Field>
              <Field>
                <span>When you answer <Hint>(optional)</Hint></span>
                <Input value={draft.hours} placeholder="Mon–Sat, 9:30 am – 6:30 pm" maxLength={L.supportHoursMax} onChange={(e) => set({ hours: e.target.value })} />
              </Field>
            </Inline>
            {input && (input.support.whatsapp || input.support.phone) && (
              <Points>
                {input.support.whatsapp && <li>WhatsApp button opens a chat with {formatPhone(input.support.whatsapp)}.</li>}
                {input.support.phone && <li>Call button dials {formatPhone(input.support.phone)}.</li>}
              </Points>
            )}
          </Panel>

          <SaveBar>
            <div>
              {problems.length > 0 ? (
                <Problems role="alert">{problems.map((p) => <li key={p}>{p}</li>)}</Problems>
              ) : error ? (
                <FormError role="alert">{error}</FormError>
              ) : justSaved ? (
                <Text variant="bodySm" tone="secondary">Saved. The store shows the new settings now.</Text>
              ) : dirty ? (
                <Text variant="bodySm" tone="secondary">You have unsaved changes.</Text>
              ) : saved.updatedBy && saved.updatedAt ? (
                <Text variant="bodySm" tone="muted">Last changed {formatWhen(saved.updatedAt)} by {saved.updatedBy}</Text>
              ) : null}
            </div>
            <Button type="button" variant="ghost" onClick={() => set(toDraft(saved))} disabled={!dirty || busy}>Undo changes</Button>
            <Button type="button" onClick={save} disabled={!dirty || busy || problems.length > 0}>{busy ? 'Saving…' : 'Save changes'}</Button>
          </SaveBar>
        </>
      )}
    </Wrapper>
  );
}
