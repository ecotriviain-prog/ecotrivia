import { ADMIN_CODE_LENGTH, AdminCodeSent } from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo, Button, Field, FormError, Icon, Input, Modal, OtpInput } from '@/components';
import { useAuth } from '@/context';
import { PATHS } from '@/router/paths';
import { authApi } from '@/services';
import {
  BackLink,
  Badge,
  Body,
  Footnote,
  Form,
  Heading,
  Header,
  LinkButton,
  Resend,
  Subheading,
} from './AdminLoginPage.style';

type Step = { name: 'email' } | { name: 'code'; sent: AdminCodeSent };

/**
 * Admin sign-in, shown as a dialog over a brand backdrop.
 * Step 1: email only (must be an allow-listed admin email). Step 2: the 6-digit code emailed to it.
 */
export function AdminLoginPage() {
  const { user, ready, verifyAdminCode } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? PATHS.adminAnnouncements;

  const [step, setStep] = useState<Step>({ name: 'email' });
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  if (ready && user?.role === 'ADMIN') return <Navigate to={from} replace />;

  const requestCode = async () => {
    setBusy(true);
    setError(undefined);
    try {
      const sent = await authApi.requestAdminCode(email.trim());
      setStep({ name: 'code', sent });
      setCode('');
      setResendIn(sent.resendAfterSeconds);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (value = code) => {
    if (value.length !== ADMIN_CODE_LENGTH || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      await verifyAdminCode(email.trim(), value);
      navigate(from, { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setCode('');
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (step.name === 'email') requestCode();
    else verify();
  };

  return (
    <Modal open backdrop="brand" size="sm" labelledBy="admin-login-title">
      <Body>
        <Header>
          <BrandLogo variant="mark" height={56} />
          <Badge><Icon name="shield" size={14} /> Admin</Badge>
        </Header>

        {step.name === 'email' ? (
          <div>
            <Heading id="admin-login-title">Admin sign-in</Heading>
            <Subheading>Enter your admin email. We'll send a one-time code to that inbox.</Subheading>
          </div>
        ) : (
          <div>
            <Heading id="admin-login-title">Check your email</Heading>
            <Subheading>
              We sent a {ADMIN_CODE_LENGTH}-digit code to <strong>{step.sent.sentTo}</strong>. It expires in{' '}
              {Math.round(step.sent.expiresInSeconds / 60)} minutes.
            </Subheading>
          </div>
        )}

        <Form onSubmit={onSubmit}>
          {step.name === 'email' ? (
            <Field>
              Email
              <Input
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
              />
            </Field>
          ) : (
            <OtpInput
              value={code}
              onChange={setCode}
              onComplete={verify}
              disabled={busy}
              invalid={!!error}
              length={ADMIN_CODE_LENGTH}
            />
          )}

          {error && (
            <FormError role="alert">
              <Icon name="alert" size={18} /> {error}
            </FormError>
          )}

          <Button type="submit" size="lg" fullWidth disabled={busy || (step.name === 'code' && code.length < ADMIN_CODE_LENGTH)}>
            {busy ? 'Please wait…' : step.name === 'email' ? 'Send code' : 'Verify & sign in'}
          </Button>

          {step.name === 'code' && (
            <Resend>
              <LinkButton type="button" onClick={() => { setStep({ name: 'email' }); setError(undefined); }}>
                Use a different email
              </LinkButton>
              {resendIn > 0 ? (
                <span>Resend in {resendIn}s</span>
              ) : (
                <LinkButton type="button" onClick={requestCode} disabled={busy}>Resend code</LinkButton>
              )}
            </Resend>
          )}
        </Form>

        <Footnote>
          <Icon name="lock" size={14} /> Only authorised EcoTrivia admins can sign in here.
        </Footnote>
        <BackLink to={PATHS.home}>← Back to the store</BackLink>
      </Body>
    </Modal>
  );
}
