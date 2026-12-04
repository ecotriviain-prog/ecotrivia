import {
  AdminCoupon,
  COUPON_CODE_PATTERN,
  COUPON_LIMITS,
  CouponInput,
  CouponKind,
  couponLabel,
  formatPrice,
  normalizeCouponCode,
  todayInIndia,
} from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { Button, Field, FormError, FormRow, Input, Switch } from '@/components';
import { Form, FormActions, FormIntro, FormTitle, Hint, SegmentButton, Segmented } from '../../../shared/AdminUi.style';
import { Example } from './CouponForm.style';

interface Props {
  /** Present when editing. */
  initial?: AdminCoupon;
  onSubmit: (input: CouponInput) => Promise<void>;
  onCancel: () => void;
}

const num = (s: string) => (s.trim() === '' ? null : Number(s));

export function CouponForm({ initial, onSubmit, onCancel }: Props) {
  const [code, setCode] = useState(initial?.code ?? '');
  const [kind, setKind] = useState<CouponKind>(initial?.kind ?? 'PERCENT');
  const [value, setValue] = useState(initial ? String(initial.value) : '');
  const [minOrder, setMinOrder] = useState(initial?.minOrder ? String(initial.minOrder) : '');
  const [expiresOn, setExpiresOn] = useState(initial?.expiresOn ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [showOnStore, setShowOnStore] = useState(initial?.showOnStore ?? false);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const used = !!initial?.uses;
  const v = num(value);
  const min = num(minOrder);
  const problem = (() => {
    if (!COUPON_CODE_PATTERN.test(code)) return `Code: ${COUPON_LIMITS.codeMin}–${COUPON_LIMITS.codeMax} capital letters, numbers or dashes`;
    if (v === null || !(v > 0)) return kind === 'PERCENT' ? 'Enter the percent off' : 'Enter the ₹ off';
    if (kind === 'PERCENT' && (!Number.isInteger(v) || v > COUPON_LIMITS.percentMax)) return `Percent off: a whole number from 1 to ${COUPON_LIMITS.percentMax}`;
    if (kind === 'AMOUNT' && v > COUPON_LIMITS.amountMax) return `₹ off: at most ${formatPrice(COUPON_LIMITS.amountMax)}`;
    if (min !== null && !(min > 0)) return 'Minimum order: leave empty or enter an amount';
    if (kind === 'AMOUNT' && min !== null && v > min) return 'The ₹ off can’t be more than the minimum order';
    return undefined;
  })();

  // A worked example so the admin sees exactly what a shopper gets.
  const example = !problem && v ? (() => {
    const items = Math.max(min ?? 0, 1000);
    const off = kind === 'PERCENT' ? Math.round(items * v) / 100 : Math.min(v, items);
    return `${couponLabel({ kind, value: v })}: on items worth ${formatPrice(items)} the shopper pays ${formatPrice(items - off)} plus any delivery.`;
  })() : undefined;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (problem) return setError(problem);
    setSaving(true);
    setError(undefined);
    try {
      await onSubmit({ code, kind, value: v!, minOrder: min, expiresOn: expiresOn || null, isActive, showOnStore, note: note.trim() || null });
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  const title = initial ? `Edit ${initial.code}` : 'New coupon';

  return (
    <Form onSubmit={handleSubmit} aria-label={title} noValidate>
      <FormTitle id="coupon-form-title">{title}</FormTitle>
      <FormIntro>Shoppers type the code at checkout. It takes money off the items, never the delivery fee.</FormIntro>

      <FormRow>
        <Field>
          <span>Code {used && <Hint>(used, so it can’t be renamed)</Hint>}</span>
          <Input
            value={code}
            onChange={(e) => setCode(normalizeCouponCode(e.target.value).replace(/[^A-Z0-9-]/g, ''))}
            maxLength={COUPON_LIMITS.codeMax}
            placeholder="WELCOME10"
            disabled={used}
            required
            autoFocus={!initial}
          />
        </Field>
        <Field as="div">
          <span>Discount</span>
          <Segmented role="group" aria-label="Kind of discount">
            <SegmentButton type="button" aria-pressed={kind === 'PERCENT'} onClick={() => setKind('PERCENT')}>% off</SegmentButton>
            <SegmentButton type="button" aria-pressed={kind === 'AMOUNT'} onClick={() => setKind('AMOUNT')}>₹ off</SegmentButton>
          </Segmented>
        </Field>
      </FormRow>

      <FormRow>
        <Field>
          {kind === 'PERCENT' ? 'Percent off' : 'Rupees off'}
          <Input
            type="number"
            inputMode="decimal"
            min={1}
            max={kind === 'PERCENT' ? COUPON_LIMITS.percentMax : COUPON_LIMITS.amountMax}
            step={kind === 'PERCENT' ? 1 : 0.01}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={kind === 'PERCENT' ? '10' : '100'}
            required
          />
        </Field>
        <Field>
          <span>Minimum order <Hint>(optional, ₹ of items)</Hint></span>
          <Input type="number" inputMode="decimal" min={1} step={0.01} value={minOrder} onChange={(e) => setMinOrder(e.target.value)} placeholder="No minimum" />
        </Field>
      </FormRow>

      <FormRow>
        <Field>
          <span>Last valid day <Hint>(optional, India time)</Hint></span>
          <Input type="date" value={expiresOn} min={initial?.expiresOn && initial.expiresOn < todayInIndia() ? undefined : todayInIndia()} onChange={(e) => setExpiresOn(e.target.value)} />
        </Field>
        <Field>
          <span>Note for the team <Hint>(optional, shoppers don’t see it)</Hint></span>
          <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={COUPON_LIMITS.noteMax} placeholder="Instagram giveaway" />
        </Field>
      </FormRow>

      {example && <Example>{example}</Example>}

      <Switch checked={isActive} onChange={setIsActive} label="Code works at checkout" />
      <Switch checked={showOnStore} onChange={setShowOnStore} label="Show on product pages" />
      <Hint>
        {showOnStore
          ? 'Listed under “Offers for you” on every product page (newest 3 shown), so anyone can use it. It disappears after its last valid day.'
          : 'Private: only shoppers you give the code to can use it.'}
      </Hint>

      {error && <FormError role="alert">{error}</FormError>}

      <FormActions>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Saving…' : initial ? 'Save changes' : 'Add coupon'}</Button>
      </FormActions>
    </Form>
  );
}
