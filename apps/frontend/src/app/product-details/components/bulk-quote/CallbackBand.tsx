import {
  BulkPricing, ENQUIRY_LIMITS, ENQUIRY_LOCATIONS_LABEL, EnquiryLocations, ProductVariant, tierLabel,
} from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { Button, Container, Field, FormError, Icon, Input, PhoneInput } from '@/components';
import { useAuth } from '@/context';
import { enquiriesApi } from '@/services';
import { localPhone, PHONE_OK } from './BulkQuote';
import { Band, Choices, FormGrid, Intro, Send, Thanks } from './CallbackBand.style';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOCATIONS = Object.keys(ENQUIRY_LOCATIONS_LABEL) as EnquiryLocations[];

interface Props {
  id: string;
  productId: string;
  variant?: ProductVariant;
  pricing: BulkPricing;
}

/** "Request a call back": the full corporate form below a bulk-priced product. */
export function CallbackBand({ id, productId, variant, pricing }: Props) {
  const { user } = useAuth();
  const [f, setF] = useState({ name: user?.name ?? '', phone: localPhone(user?.phone), email: user?.email ?? '', company: '' });
  const [quantity, setQuantity] = useState('');
  const [locations, setLocations] = useState<EnquiryLocations | ''>('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem =
      f.name.trim().length < 2 ? 'Enter your name'
      : !PHONE_OK.test(f.phone) ? 'Enter a 10-digit mobile number'
      : !EMAIL.test(f.email.trim()) ? 'Enter a valid email address'
      : !f.company.trim() ? 'Enter your company name'
      : !quantity ? 'Choose an order quantity'
      : !locations ? 'Choose the delivery locations'
      : undefined;
    if (problem) return setError(problem);
    setError(undefined);
    setSending(true);
    try {
      await enquiriesApi.send({
        source: 'CALLBACK', productId, variantId: variant?.id, name: f.name.trim(), phone: f.phone,
        email: f.email.trim(), company: f.company.trim(), quantity, locations: locations as EnquiryLocations,
      });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Band id={id} aria-labelledby={`${id}-title`}>
      <Container>
        <Intro>
          <h2 id={`${id}-title`}>Corporate gifting, made simple.</h2>
          <p>Plants for your team, clients and partners, with branding and bulk delivery. Tell us what you need and we will call you back.</p>
        </Intro>

        {sent ? (
          <Thanks role="status">
            <Icon name="check" size={20} />
            <p>
              <strong>Thanks, {f.name.trim().split(/\s+/)[0]}. We have your request.</strong>
              Our corporate team will call you on +91 {f.phone.slice(0, 5)} {f.phone.slice(5)} to plan your order.
            </p>
          </Thanks>
        ) : (
          <FormGrid onSubmit={submit} noValidate aria-label="Request a call back">
            <Field>
              Name*
              <Input value={f.name} onChange={(e) => set('name')(e.target.value)} maxLength={ENQUIRY_LIMITS.nameMax} autoComplete="name" />
            </Field>
            <Field>
              Phone*
              <PhoneInput value={f.phone} onChange={set('phone')} />
            </Field>
            <Field>
              Email*
              <Input type="email" value={f.email} onChange={(e) => set('email')(e.target.value)} maxLength={ENQUIRY_LIMITS.emailMax} autoComplete="email" />
            </Field>
            <Field>
              Company name*
              <Input value={f.company} onChange={(e) => set('company')(e.target.value)} maxLength={ENQUIRY_LIMITS.companyMax} autoComplete="organization" />
            </Field>

            <Choices>
              <legend>Order quantity*</legend>
              <div>
                {pricing.tiers.map((t) => {
                  const label = tierLabel(t);
                  return (
                    <label key={label}>
                      <input type="radio" name={`${id}-qty`} value={label} checked={quantity === label} onChange={() => { setQuantity(label); setError(undefined); }} /> {label}
                    </label>
                  );
                })}
              </div>
            </Choices>
            <Choices>
              <legend>Delivery locations*</legend>
              <div>
                {LOCATIONS.map((l) => (
                  <label key={l}>
                    <input type="radio" name={`${id}-loc`} value={l} checked={locations === l} onChange={() => { setLocations(l); setError(undefined); }} /> {ENQUIRY_LOCATIONS_LABEL[l]}
                  </label>
                ))}
              </div>
            </Choices>

            <Send data-wide>
              {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
              <Button type="submit" size="lg" disabled={sending}>{sending ? 'Sending…' : 'Request a call back'}</Button>
            </Send>
          </FormGrid>
        )}
      </Container>
    </Band>
  );
}
