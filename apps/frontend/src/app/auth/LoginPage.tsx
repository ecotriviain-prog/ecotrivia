import { FormEvent, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Field, FormError, Icon, Input } from '@/components';
import { useAuth } from '@/context';
import { PATHS } from '@/router/paths';
import { Form, Switch, SwitchLink } from './Auth.style';
import { AuthLayout } from './AuthLayout';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? PATHS.home;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(undefined);
    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your EcoTrivia account.">
      <Form onSubmit={handleSubmit}>
        <Field>Email<Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field>Password<Input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
        <Button type="submit" size="lg" fullWidth disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</Button>
      </Form>
      <Switch>New here? <SwitchLink to={PATHS.register}>Create an account</SwitchLink></Switch>
    </AuthLayout>
  );
}
