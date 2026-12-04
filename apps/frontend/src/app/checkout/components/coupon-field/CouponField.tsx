import { AppliedCoupon, COUPON_LIMITS, formatPrice, normalizeCouponCode } from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { Button, Icon, Input } from '@/components';
import { couponsApi } from '@/services';
import { Applied, AppliedText, Box, Entry, Problem, ToggleButton } from './CouponField.style';

interface Props {
  cartId: string;
  coupon?: AppliedCoupon;
  onChange: (coupon?: AppliedCoupon) => void;
  disabled?: boolean;
}

/** "Have a coupon code?" → type, Apply → the code and the saving, with Remove. */
export function CouponField({ cartId, coupon, onChange, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();

  const apply = async (e: FormEvent) => {
    e.preventDefault();
    const clean = normalizeCouponCode(code);
    if (!clean) return setProblem('Type a code first');
    setBusy(true);
    setProblem(undefined);
    try {
      onChange(await couponsApi.apply(clean, cartId));
      setCode('');
    } catch (err) {
      setProblem((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (coupon) {
    return (
      <Applied>
        <Icon name="tag" size={18} />
        <AppliedText>
          <strong>{coupon.code}</strong>
          <small>{coupon.label} · you save {formatPrice(coupon.discount)}</small>
        </AppliedText>
        <Button type="button" size="sm" variant="ghost" onClick={() => onChange(undefined)} disabled={disabled} aria-label={`Remove code ${coupon.code}`}>
          Remove
        </Button>
      </Applied>
    );
  }

  if (!open) {
    return (
      <ToggleButton type="button" onClick={() => setOpen(true)} aria-expanded={false}>
        <Icon name="tag" size={18} /> Have a coupon code?
      </ToggleButton>
    );
  }

  return (
    <Box onSubmit={apply} aria-label="Coupon code">
      <Entry>
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Coupon code"
          aria-label="Coupon code"
          aria-invalid={!!problem}
          aria-describedby={problem ? 'coupon-problem' : undefined}
          maxLength={COUPON_LIMITS.codeMax + 10}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
        <Button type="submit" variant="outlined" disabled={busy || disabled}>{busy ? 'Checking…' : 'Apply'}</Button>
      </Entry>
      {problem && <Problem id="coupon-problem" role="alert">{problem}</Problem>}
    </Box>
  );
}
