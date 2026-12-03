import { AUTH_CODE_LENGTH } from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useState } from 'react';
import { Button, FormError, Icon, OtpInput } from '@/components';
import { Form, LinkButton, Note, Resend } from './CodeStep.style';

const RESEND_AFTER_SECONDS = 30;

interface Props {
  email: string;
  /** Resolve on success; reject with an Error whose message is shown. */
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onBack: () => void;
  backLabel?: string;
  submitLabel?: string;
}

/** "Check your email" step: 6-digit code, resend countdown, and a way back. */
export function CodeStep({ email, onVerify, onResend, onBack, backLabel = 'Use a different email', submitLabel = 'Verify' }: Props) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(RESEND_AFTER_SECONDS);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  const verify = async (value = code) => {
    if (value.length !== AUTH_CODE_LENGTH || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      await onVerify(value);
    } catch (err) {
      setError((err as Error).message);
      setCode('');
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await onResend();
      setCode('');
      setResendIn(RESEND_AFTER_SECONDS);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    verify();
  };

  return (
    <Form onSubmit={onSubmit}>
      <Note>
        We sent a {AUTH_CODE_LENGTH}-digit code to <strong>{email}</strong>.
      </Note>
      <OtpInput value={code} onChange={setCode} onComplete={verify} disabled={busy} invalid={!!error} length={AUTH_CODE_LENGTH} />
      {error && (
        <FormError role="alert">
          <Icon name="alert" size={18} /> {error}
        </FormError>
      )}
      <Button type="submit" size="lg" fullWidth disabled={busy || code.length < AUTH_CODE_LENGTH}>
        {busy ? 'Please wait…' : submitLabel}
      </Button>
      <Resend>
        <LinkButton type="button" onClick={onBack} disabled={busy}>{backLabel}</LinkButton>
        {resendIn > 0 ? (
          <span>Resend in {resendIn}s</span>
        ) : (
          <LinkButton type="button" onClick={resend} disabled={busy}>Resend code</LinkButton>
        )}
      </Resend>
    </Form>
  );
}
