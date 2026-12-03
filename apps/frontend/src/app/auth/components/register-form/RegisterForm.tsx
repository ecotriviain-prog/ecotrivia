import { useSignUp } from '@clerk/react';
import { FormEvent, useState } from 'react';
import { Button, Field, FormError, Icon, Input, PasswordInput, PhoneInput } from '@/components';
import { useAuth } from '@/context';
import { clerkErrorMessage } from '@/services';
import { CodeStep } from '../code-step';
import { Captcha, Form, Hint } from './RegisterForm.style';

const EMPTY = { name: '', email: '', phone: '', password: '' };

interface Props {
  onSuccess: () => void;
  onCodeStep?: (active: boolean) => void;
}

/**
 * Manual sign-up with Clerk: details → emailed code → signed in.
 * The phone number travels in Clerk's unsafeMetadata and is copied to our users table by the API.
 */
export function RegisterForm({ onSuccess, onCodeStep }: Props) {
  const { signUp } = useSignUp();
  const { refresh } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const set = (key: keyof typeof EMPTY) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const showCode = (active: boolean) => {
    setVerifying(active);
    onCodeStep?.(active);
  };

  const sendCode = async () => {
    const { error } = await signUp.verifications.sendEmailCode();
    if (error) throw new Error(clerkErrorMessage(error));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(undefined);
    const [firstName, ...rest] = form.name.trim().split(/\s+/);
    try {
      const { error } = await signUp.password({
        emailAddress: form.email.trim(),
        password: form.password,
        firstName,
        lastName: rest.join(' ') || undefined,
        unsafeMetadata: { phone: form.phone },
      });
      if (error) throw new Error(clerkErrorMessage(error));
      await sendCode();
      showCode(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const verify = async (code: string) => {
    const { error } = await signUp.verifications.verifyEmailCode({ code });
    if (error) throw new Error(clerkErrorMessage(error));
    if (signUp.status !== 'complete') {
      throw new Error(`Almost there — Clerk still needs: ${signUp.missingFields.join(', ') || 'more details'}.`);
    }
    const { error: finalizeError } = await signUp.finalize();
    if (finalizeError) throw new Error(clerkErrorMessage(finalizeError));
    // Copy name + phone into our DB now rather than waiting for the next request.
    await refresh().catch(() => undefined);
    onSuccess();
  };

  if (verifying) {
    return (
      <CodeStep
        email={form.email.trim()}
        submitLabel="Verify & create account"
        backLabel="Edit details"
        onBack={() => showCode(false)}
        onResend={sendCode}
        onVerify={verify}
      />
    );
  }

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
      {/* Clerk renders its bot-protection challenge here when it's switched on. */}
      <Captcha id="clerk-captcha" />
      <Button type="submit" size="lg" fullWidth disabled={submitting}>
        {submitting ? 'Creating your account…' : 'Create account'}
      </Button>
    </Form>
  );
}
