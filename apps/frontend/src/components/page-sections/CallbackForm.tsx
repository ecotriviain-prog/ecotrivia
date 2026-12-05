import { ENQUIRY_LIMITS, HomeSection } from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { Button, Field, FormError, Icon, Input, PhoneInput, Select, TextArea } from '@/components';
import { useAuth } from '@/context';
import { enquiriesApi } from '@/services';
import { FormGrid, Send, Thanks } from './CallbackForm.style';
import { SectionShell } from './shared/SectionShell';

const PHONE_OK = /^[6-9]\d{9}$/;
const localPhone = (e164?: string) => (e164?.startsWith('+91') ? e164.slice(3) : '');

/** CALLBACK: "Request a call back" for a garden service in one of the cities served. */
export function CallbackForm({ section }: { section: HomeSection }) {
  const { user } = useAuth();
  const cities = section.config.cities ?? [];
  const services = section.config.services ?? [];
  const [f, setF] = useState({ name: user?.name ?? '', phone: localPhone(user?.phone), city: '', service: '', message: '' });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => { setF((x) => ({ ...x, [k]: v })); setError(undefined); };

  if (!cities.length || !services.length) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem =
      f.name.trim().length < 2 ? 'Enter your name'
      : !PHONE_OK.test(f.phone) ? 'Enter a 10-digit mobile number'
      : !f.city ? 'Choose your city'
      : !f.service ? 'Choose a service'
      : undefined;
    if (problem) return setError(problem);
    setSending(true);
    try {
      await enquiriesApi.send({
        source: 'SERVICE', name: f.name.trim(), phone: f.phone, city: f.city, service: f.service,
        message: f.message.trim() || undefined,
      });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle}>
      {sent ? (
        <Thanks role="status">
          <Icon name="check" size={20} />
          <p>
            <strong>Thanks, {f.name.trim().split(/\s+/)[0]}. We have your request.</strong>
            We will call you on +91 {f.phone.slice(0, 5)} {f.phone.slice(5)} about {f.service.toLowerCase()} in {f.city}.
          </p>
        </Thanks>
      ) : (
        <FormGrid onSubmit={submit} noValidate aria-label={section.title ?? 'Request a call back'}>
          <Field>
            Name*
            <Input value={f.name} onChange={(e) => set('name')(e.target.value)} maxLength={ENQUIRY_LIMITS.nameMax} autoComplete="name" />
          </Field>
          <Field>
            Mobile number*
            <PhoneInput value={f.phone} onChange={set('phone')} />
          </Field>
          <Field>
            City*
            <Select value={f.city} onChange={(e) => set('city')(e.target.value)}>
              <option value="">Choose your city…</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </Field>
          <Field>
            Service*
            <Select value={f.service} onChange={(e) => set('service')(e.target.value)}>
              <option value="">Choose a service…</option>
              {services.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
          <Field data-wide>
            Anything we should know? (optional)
            <TextArea rows={3} value={f.message} maxLength={ENQUIRY_LIMITS.messageMax}
              placeholder="e.g. a 10 × 6 ft balcony that gets afternoon sun" onChange={(e) => set('message')(e.target.value)} />
          </Field>
          <Send data-wide>
            {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
            <Button type="submit" size="lg" disabled={sending}>{sending ? 'Sending…' : section.config.buttonLabel || 'Request a call back'}</Button>
          </Send>
        </FormGrid>
      )}
    </SectionShell>
  );
}
