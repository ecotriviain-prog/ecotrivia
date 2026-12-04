import {
  BulkPricing, ENQUIRY_LIMITS, ProductVariant, formatPrice, tierLabel, tierUnitPrice,
} from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { Button, FormError, Icon, Input, PhoneInput } from '@/components';
import { useAuth } from '@/context';
import { enquiriesApi } from '@/services';
import { Contact, Done, Head, Perks, PriceBox, Root, Save, Submit, Tier, Tiers } from './BulkQuote.style';

/** The signed-in shopper's 10 local digits, if their account has a mobile. */
export const localPhone = (e164?: string) => (e164?.startsWith('+91') ? e164.slice(3) : '');
export const PHONE_OK = /^[6-9]\d{9}$/;

interface Props {
  productId: string;
  variant?: ProductVariant;
  pricing: BulkPricing;
  /** id of the call-back form further down. */
  callbackId: string;
}

/**
 * Corporate gift buying area: price a unit for the chosen band, the admin's quantity bands, and a
 * two-field quote request. The team calls back with the final quote; nothing is charged here.
 */
export function BulkQuote({ productId, variant, pricing, callbackId }: Props) {
  const { user } = useAuth();
  const [tierIndex, setTierIndex] = useState(0);
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(localPhone(user?.phone));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);

  const tier = pricing.tiers[tierIndex] ?? pricing.tiers[0];
  const price = variant?.price ?? 0;
  const unit = tierUnitPrice(price, tier);
  // Struck price: the shop's own original price when it has one, else the single-unit price.
  const was = Math.max(variant?.compareAtPrice ?? 0, price);
  const save = was > unit ? Math.floor(((was - unit) * 100) / was) : 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError('Enter your name');
    if (!PHONE_OK.test(phone)) return setError('Enter a 10-digit mobile number');
    setError(undefined);
    setSending(true);
    try {
      await enquiriesApi.send({ source: 'QUOTE', productId, variantId: variant?.id, name: name.trim(), phone, quantity: tierLabel(tier) });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Root onSubmit={submit} noValidate aria-label="Bulk order quote">
      <PriceBox>
        <p>
          <strong>{formatPrice(unit)}</strong>
          <span>a unit</span>
          {save > 0 && <s>{formatPrice(was)}</s>}
        </p>
        {save > 0 && <Save>You save {save}%</Save>}
        <small>For {tierLabel(tier)} units · inclusive of all taxes</small>
      </PriceBox>

      <div role="radiogroup" aria-labelledby="bulk-qty">
        <Head>
          <h2 id="bulk-qty">Select quantity</h2>
          {pricing.tiers.length > 1 && <small>bigger orders unlock better pricing</small>}
        </Head>
        <Tiers>
          {pricing.tiers.map((t, i) => (
            <Tier key={i} $checked={i === tierIndex}>
              <input type="radio" name="bulk-tier" checked={i === tierIndex} onChange={() => setTierIndex(i)} disabled={sent} />
              <span>{tierLabel(t)}</span>
              <small>{t.percentOff > 0 ? `${t.percentOff}% off` : 'Base price'}</small>
            </Tier>
          ))}
        </Tiers>
      </div>

      {sent ? (
        <Done role="status">
          <Icon name="check" size={20} />
          <p>
            <strong>Thanks, {name.trim().split(/\s+/)[0]}. We have your request.</strong>
            Our team will call you on +91 {phone.slice(0, 5)} {phone.slice(5)} with a quote for {tierLabel(tier)} units.
          </p>
        </Done>
      ) : (
        <>
          <div>
            <Head>
              <h2 id="bulk-contact">Contact details</h2>
              <small>so we can send your quote</small>
            </Head>
            <Contact>
              <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={ENQUIRY_LIMITS.nameMax} placeholder="Your name" autoComplete="name" aria-label="Your name" />
              <PhoneInput value={phone} onChange={setPhone} placeholder="10-digit mobile number" aria-label="Mobile number" />
            </Contact>
          </div>
          {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
          <Submit>
            <Button type="submit" size="lg" endIcon="arrowRight" disabled={sending}>{sending ? 'Sending…' : 'Get my quote'}</Button>
            <p>or <a href={`#${callbackId}`}>talk to our corporate team</a></p>
          </Submit>
        </>
      )}

      {pricing.perks.length > 0 && (
        <Perks aria-label="Included with bulk orders">
          {pricing.perks.map((p) => <li key={p}><Icon name="check" size={14} /> {p}</li>)}
        </Perks>
      )}
    </Root>
  );
}
