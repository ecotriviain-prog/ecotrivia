import { useReverification, useSession, useUser } from '@clerk/react';
import { FormEvent, useRef, useState } from 'react';
import { Button, Field, FormError, Icon, OtpInput, PasswordInput, Switch } from '@/components';
import { clerkErrorMessage } from '@/services';
import { SettingsCard } from '../settings-card';
import { Cards, CodeStep, Done, Foot, Ways } from './PasswordPanel.style';

const MIN = 8;

type Pending = { complete: () => void; cancel: () => void };

/**
 * Password: change it (or set one, for accounts made with Google or an email code), through Clerk.
 * Clerk asks the person to prove it's them first: the current password does that, or, without one,
 * a code we email them. Next to it, the ways this account can sign in.
 */
export function PasswordPanel() {
  const { user } = useUser();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [signOutOthers, setSignOutOthers] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<string>();
  const { session } = useSession();
  // Waiting for the emailed code (accounts without a password).
  const [pending, setPending] = useState<Pending | null>(null);
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);
  // Set when the identity check itself failed, so that message is the one shown.
  const verifyError = useRef<string | undefined>(undefined);

  const hasPassword = !!user?.passwordEnabled;
  const updatePassword = useReverification(
    (params: { newPassword: string; currentPassword?: string; signOutOfOtherSessions: boolean }) => user!.updatePassword(params),
    {
      onNeedsReverification: ({ complete, cancel, level }) => {
        void (async () => {
          try {
            await session!.startVerification({ level: level ?? 'first_factor' });
            if (hasPassword) {
              await session!.attemptFirstFactorVerification({ strategy: 'password', password: current });
              complete();
            } else {
              const email = user!.primaryEmailAddress!;
              await session!.prepareFirstFactorVerification({ strategy: 'email_code', emailAddressId: email.id });
              setCode('');
              setPending({ complete, cancel });
            }
          } catch (err) {
            verifyError.current = clerkErrorMessage(err, 'We couldn’t confirm it’s you. Please try again.');
            cancel();
          }
        })();
      },
    },
  );

  if (!user) return null;
  const google = user.externalAccounts.find((a) => a.provider === 'google');

  const checkCode = async (value = code) => {
    if (!pending || value.length < 6) return;
    setChecking(true);
    setError(undefined);
    try {
      await session!.attemptFirstFactorVerification({ strategy: 'email_code', code: value });
      const p = pending;
      setPending(null);
      p.complete();
    } catch (err) {
      setError(clerkErrorMessage(err, 'That code didn’t work. Please check it and try again.'));
    } finally {
      setChecking(false);
    }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setError(undefined);
    setDone(undefined);
    if (next.length < MIN) return setError(`Use at least ${MIN} characters.`);
    if (next !== again) return setError('The two new passwords don’t match.');
    setSaving(true);
    verifyError.current = undefined;
    try {
      await updatePassword({ newPassword: next, ...(hasPassword && { currentPassword: current }), signOutOfOtherSessions: signOutOthers });
      setCurrent('');
      setNext('');
      setAgain('');
      setDone(hasPassword ? 'Your password is changed.' : 'Your password is set. You can now sign in with it too.');
    } catch (err) {
      setError(verifyError.current ?? clerkErrorMessage(err, 'We couldn’t change your password. Please try again.'));
    } finally {
      setSaving(false);
      setPending(null);
    }
  };

  return (
    <form onSubmit={save}>
      <Cards>
        <SettingsCard title={hasPassword ? 'Change Password' : 'Set a Password'} sub={hasPassword ? 'Keep your account secure' : 'You sign in with Google or an email code; add a password too'}>
          {hasPassword && (
            <Field>Current password<PasswordInput required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} /></Field>
          )}
          <Field>New password<PasswordInput required minLength={MIN} autoComplete="new-password" placeholder={`At least ${MIN} characters`} value={next} onChange={(e) => setNext(e.target.value)} /></Field>
          <Field>Confirm new password<PasswordInput required minLength={MIN} autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} /></Field>
          <Switch checked={signOutOthers} onChange={setSignOutOthers} label="Sign out on my other devices" />
          {pending && (
            <CodeStep role="group" aria-label="Confirm it's you">
              <strong>Confirm it’s you</strong>
              <span>We emailed a 6-digit code to {user.primaryEmailAddress?.emailAddress}.</span>
              <OtpInput value={code} onChange={setCode} onComplete={(v) => void checkCode(v)} disabled={checking} />
              <div>
                <Button type="button" size="sm" onClick={() => void checkCode()} disabled={checking || code.length < 6}>{checking ? 'Checking…' : 'Confirm'}</Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => { pending.cancel(); setPending(null); }}>Cancel</Button>
              </div>
            </CodeStep>
          )}
        </SettingsCard>

        <SettingsCard title="How You Sign In" sub="Ways into this account">
          <Ways>
            <li><Icon name="mail" size={20} /><span><strong>Email code</strong>{user.primaryEmailAddress?.emailAddress}</span><Icon name="check" size={18} /></li>
            <li>
              <Icon name="lock" size={20} />
              <span><strong>Password</strong>{hasPassword ? 'Set' : 'Not set yet'}</span>
              {hasPassword && <Icon name="check" size={18} />}
            </li>
            <li>
              <Icon name="user" size={20} />
              <span><strong>Google</strong>{google ? google.emailAddress : 'Not connected. Use “Continue with Google” when signing in with the same email.'}</span>
              {google && <Icon name="check" size={18} />}
            </li>
          </Ways>
        </SettingsCard>
      </Cards>
      <Foot>
        {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
        {done && <Done role="status"><Icon name="check" size={18} /> {done}</Done>}
        <Button type="submit" startIcon="lock" disabled={saving || !next}>{saving ? 'Saving…' : hasPassword ? 'Change password' : 'Set password'}</Button>
      </Foot>
    </form>
  );
}
