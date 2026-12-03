import { FormEvent, useState } from 'react';
import { Button, Field, FormError, Icon, Input, PasswordInput, PhoneInput } from '@/components';
import { useAuth } from '@/context';
import { Form, Hint } from './RegisterForm.style';

const EMPTY = { name: '', email: '', phone: '', password: '' };

export function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const { register } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof EMPTY) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(undefined);
    try {
      await register({ ...form, name: form.name.trim(), email: form.email.trim() });
      onSuccess();
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Field>
        Full name
        <Input
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          placeholder="Aarav Sharma"
          value={form.name}
          onChange={(e) => set('name')(e.target.value)}
        />
      </Field>
      <Field>
        Email
        <Input
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => set('email')(e.target.value)}
        />
      </Field>
      <Field>
        Mobile number
        <PhoneInput required placeholder="98765 43210" value={form.phone} onChange={set('phone')} />
        <Hint>For delivery updates. We'll add OTP verification soon.</Hint>
      </Field>
      <Field>
        Password
        <PasswordInput
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={(e) => set('password')(e.target.value)}
        />
      </Field>
      {error && (
        <FormError role="alert">
          <Icon name="alert" size={18} /> {error}
        </FormError>
      )}
      <Button type="submit" size="lg" fullWidth disabled={submitting}>
        {submitting ? 'Creating your account…' : 'Create account'}
      </Button>
    </Form>
  );
}
