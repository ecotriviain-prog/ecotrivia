import { useSignIn } from '@clerk/react';
import { FormEvent, useState } from 'react';
import { Button, Field, FormError, Icon, Input, PasswordInput } from '@/components';
import { clerkErrorMessage } from '@/services';
import { CodeStep } from '../code-step';
import { Form, Row, TextButton } from './LoginForm.style';

/** 'first' = passwordless email code; 'mfa' = extra check Clerk asks for (e.g. a new device). */
type CodeMode = 'first' | 'mfa';

interface Props {
  onSuccess: () => void;
  /** Lets the modal hide Google / tabs while the code step is showing. */
  onCodeStep?: (active: boolean) => void;
}

/** Email + password, or a one-time email code. Clerk does the checking. */
export function LoginForm({ onSuccess, onCodeStep }: Props) {
  const { signIn } = useSignIn();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [codeMode, setCodeMode] = useState<CodeMode | null>(null);

  const showCode = (mode: CodeMode | null) => {
    setCodeMode(mode);
    onCodeStep?.(mode !== null);
  };

  /** Called after every Clerk step: either we're done, or Clerk wants an emailed code. */
  const continueSignIn = async () => {
    if (signIn.status === 'complete') {
      const { error } = await signIn.finalize();
      if (error) throw new Error(clerkErrorMessage(error));
      onSuccess();
      return;
    }
    if (signIn.status === 'needs_second_factor' || signIn.status === 'needs_client_trust') {
      const { error } = await signIn.mfa.sendEmailCode();
      if (error) throw new Error(clerkErrorMessage(error));
      showCode('mfa');
      return;
    }
    throw new Error("We couldn't finish signing you in. Try “Email me a code” instead.");
  };

  const run = async (step: () => Promise<{ error: unknown }>) => {
    setSubmitting(true);
    setError(undefined);
    try {
      const { error } = await step();
      if (error) throw new Error(clerkErrorMessage(error));
      await continueSignIn();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePassword = (e: FormEvent) => {
    e.preventDefault();
    run(() => signIn.password({ identifier: email.trim(), password }));
  };

  const sendEmailCode = async () => {
    const { error } = await signIn.emailCode.sendCode({ emailAddress: email.trim() });
    if (error) throw new Error(clerkErrorMessage(error));
  };

  const handleEmailCode = async () => {
    if (!email.trim()) {
      setError('Enter your email first.');
      return;
    }
    setSubmitting(true);
    setError(undefined);
    try {
      await sendEmailCode();
      showCode('first');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (codeMode) {
    return (
      <CodeStep
        email={email.trim()}
        submitLabel="Sign in"
        backLabel="Back"
        onBack={() => showCode(null)}
        onResend={codeMode === 'first' ? sendEmailCode : async () => {
          const { error } = await signIn.mfa.sendEmailCode();
          if (error) throw new Error(clerkErrorMessage(error));
        }}
        onVerify={async (code) => {
          const { error } =
            codeMode === 'first'
              ? await signIn.emailCode.verifyCode({ code })
              : await signIn.mfa.verifyEmailCode({ code });
          if (error) throw new Error(clerkErrorMessage(error));
          await continueSignIn();
        }}
      />
    );
  }

  return (
    <Form onSubmit={handlePassword}>
      <Field>
        Email
        <Input
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Field>
        Password
        <PasswordInput
          required
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      {error && (
        <FormError role="alert">
          <Icon name="alert" size={18} /> {error}
        </FormError>
      )}
      <Button type="submit" size="lg" fullWidth disabled={submitting}>
        {submitting ? 'Signing in…' : 'Sign in'}
      </Button>
      <Row>
        <span>Forgot your password?</span>
        <TextButton type="button" onClick={handleEmailCode} disabled={submitting}>
          Email me a code
        </TextButton>
      </Row>
    </Form>
  );
}
