import { useClerk, useSignIn } from '@clerk/react';
import { AUTH_CODE_LENGTH } from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { BrandLogo, Button, Field, FormError, Icon, Input, Modal, OtpInput } from '@/components';
import { useAuth } from '@/context';
import { PATHS } from '@/router/paths';
import { authApi, clerkErrorMessage } from '@/services';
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

type Step = { name: 'email' } | { name: 'code' } | { name: 'finishing' };

const RESEND_AFTER_SECONDS = 30;

/**
 * Admin sign-in, shown as a dialog over a brand backdrop.
 * Step 1: email only — the API refuses anything not in ADMIN_EMAILS.
 * Step 2: the 6-digit code Clerk emails to that inbox. The API grants ADMIN from the
 * verified email, so a code for any other address never reaches /admin.
 */
export function AdminLoginPage() {
  const { user, ready } = useAuth();
  const clerk = useClerk();
  const { signIn } = useSignIn();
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

  // Signed in and our API says ADMIN: straight in.
  if (ready && user?.role === 'ADMIN') return <Navigate to={from} replace />;

  const finishing = step.name === 'finishing';
  // Clerk finished but the API didn't grant ADMIN (shouldn't happen for an allow-listed email).
  const notAdmin = finishing && ready && user && user.role !== 'ADMIN';

  const requestCode = async () => {
    setBusy(true);
    setError(undefined);
    try {
      const address = email.trim().toLowerCase();
      await authApi.prepareAdmin(address); // 403 for anyone not allow-listed
      // One session per browser: leave any customer session before signing in as admin.
      if (clerk.isSignedIn) await clerk.signOut(() => undefined);
      const { error } = await signIn.emailCode.sendCode({ emailAddress: address });
      if (error) throw new Error(clerkErrorMessage(error));
      setStep({ name: 'code' });
      setCode('');
      setResendIn(RESEND_AFTER_SECONDS);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (value = code) => {
    if (value.length !== AUTH_CODE_LENGTH || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const { error } = await signIn.emailCode.verifyCode({ code: value });
      if (error) throw new Error(clerkErrorMessage(error));
      if (signIn.status !== 'complete') throw new Error("We couldn't finish signing you in. Request a new code.");
      const { error: finalizeError } = await signIn.finalize();
      if (finalizeError) throw new Error(clerkErrorMessage(finalizeError));
      // AuthProvider now loads our user; the redirect above fires once it's ADMIN.
      setStep({ name: 'finishing' });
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
        ) : finishing ? (
          <div>
            <Heading id="admin-login-title">Signing you in…</Heading>
            <Subheading>Opening the admin area.</Subheading>
          </div>
        ) : (
          <div>
            <Heading id="admin-login-title">Check your email</Heading>
            <Subheading>
              We sent a {AUTH_CODE_LENGTH}-digit code to <strong>{email.trim()}</strong>. It expires in 10 minutes.
            </Subheading>
          </div>
        )}

        {notAdmin && (
          <FormError role="alert">
            <Icon name="alert" size={18} /> {user.email} doesn't have admin access.
          </FormError>
        )}

        <Form onSubmit={onSubmit} hidden={finishing}>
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
              length={AUTH_CODE_LENGTH}
            />
          )}

          {error && (
            <FormError role="alert">
              <Icon name="alert" size={18} /> {error}
            </FormError>
          )}

          <Button type="submit" size="lg" fullWidth disabled={busy || (step.name === 'code' && code.length < AUTH_CODE_LENGTH)}>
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
