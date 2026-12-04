import { NEWSLETTER_EMAIL_MAX, SubscribeSource } from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { newsletterApi } from '@/services';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** State and submit handler for a newsletter sign-up form (footer or home page). */
export function useSubscribe(source: SubscribeSource) {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value) || value.length > NEWSLETTER_EMAIL_MAX) return setError('Enter a valid email address');
    setError(undefined);
    setSending(true);
    try {
      await newsletterApi.subscribe({ email: value, source });
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const change = (v: string) => {
    setEmail(v);
    if (error) setError(undefined);
  };

  return { email, setEmail: change, sending, error, done, submit };
}
