import { ChangeEvent, FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Field, FormError, Icon, Input } from '@/components';
import { useAuth } from '@/context';
import { PATHS } from '@/router/paths';
import { Form, Switch, SwitchLink } from './Auth.style';
import { AuthLayout } from './AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(undefined);
    try {
      await register(form.name, form.email, form.password);
      navigate(PATHS.home, { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute.">
      <Form onSubmit={handleSubmit}>
        <Field>Name<Input required autoComplete="name" value={form.name} onChange={set('name')} /></Field>
        <Field>Email<Input type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></Field>
        <Field>Password<Input type="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={set('password')} /></Field>
        {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
        <Button type="submit" size="lg" fullWidth disabled={submitting}>{submitting ? 'Creating…' : 'Create account'}</Button>
      </Form>
      <Switch>Already have an account? <SwitchLink to={PATHS.login}>Sign in</SwitchLink></Switch>
    </AuthLayout>
  );
}
