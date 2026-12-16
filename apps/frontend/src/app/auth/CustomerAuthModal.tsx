import { useSignIn } from '@clerk/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo, FormError, Icon, IconName, Modal } from '@/components';
import { AuthView, useAuthModal } from '@/context';
import { PATHS } from '@/router/paths';
import { clerkErrorMessage } from '@/services';
import { GoogleButton } from './components/google-button';
import { LoginForm } from './components/login-form';
import { RegisterForm } from './components/register-form';
import { SSO_RETURN_KEY } from './SsoCallbackPage';
import {
  Body,
  BrandPanel,
  BrandText,
  BrandTitle,
  Divider,
  FormPane,
  Heading,
  Legal,
  Perk,
  Perks,
  Split,
  Reason,
  Subheading,
  Tab,
  Tabs,
} from './CustomerAuthModal.style';

const PERKS: { icon: IconName; text: string }[] = [
  { icon: 'truck', text: 'Track every order in one place' },
  { icon: 'check', text: 'Faster checkout with saved details' },
  { icon: 'sprout', text: 'Plant-care tips picked for you' },
];

const COPY: Record<AuthView, { title: string; subtitle: string }> = {
  login: { title: 'Welcome back', subtitle: 'Sign in to your EcoTrivia account.' },
  register: { title: 'Create your account', subtitle: 'It takes less than a minute.' },
};

const CODE_COPY = { title: 'Check your email', subtitle: 'Enter the code to continue.' };

/** Customer sign-in / sign-up dialog. Opened from anywhere via useAuthModal().openAuth(). */
export function CustomerAuthModal() {
  const { view, redirectTo, reason, setView, closeAuth, dismissAuth } = useAuthModal();
  const navigate = useNavigate();
  const { signIn } = useSignIn();
  const [codeStep, setCodeStep] = useState(false);
  const [googleError, setGoogleError] = useState<string>();
  const [googleBusy, setGoogleBusy] = useState(false);

  // A fresh start whenever the dialog opens or switches tab.
  useEffect(() => {
    setCodeStep(false);
    setGoogleError(undefined);
  }, [view]);

  if (!view) return null;

  /** Google: Clerk sends the browser to Google, then back to /sso-callback. */
  const continueWithGoogle = async () => {
    setGoogleBusy(true);
    setGoogleError(undefined);
    sessionStorage.setItem(SSO_RETURN_KEY, redirectTo ?? window.location.pathname);
    const { error } = await signIn.sso({
      strategy: 'oauth_google',
      redirectUrl: `${window.location.origin}${redirectTo ?? window.location.pathname}`,
      redirectCallbackUrl: `${window.location.origin}${PATHS.ssoCallback}`,
    });
    if (error) {
      setGoogleError(clerkErrorMessage(error));
      setGoogleBusy(false);
    }
  };

  const copy = codeStep ? CODE_COPY : COPY[view];

  const handleSuccess = () => {
    closeAuth();
    if (redirectTo) navigate(redirectTo, { replace: true });
  };

  return (
    <Modal open onClose={dismissAuth} labelledBy="auth-modal-title" size="lg">
      <Split>
        <BrandPanel aria-hidden>
          <BrandLogo variant="mark" height={64} />
          <BrandTitle>Grow something beautiful.</BrandTitle>
          <BrandText>Planters, tools, seeds and decor — delivered to your door.</BrandText>
          <Perks>
            {PERKS.map((p) => (
              <Perk key={p.text}>
                <Icon name={p.icon} size={18} />
                {p.text}
              </Perk>
            ))}
          </Perks>
        </BrandPanel>

        <FormPane>
          <Tabs role="tablist" aria-label="Account" hidden={codeStep}>
            {(['login', 'register'] as AuthView[]).map((v) => (
              <Tab key={v} role="tab" type="button" aria-selected={view === v} onClick={() => setView(v)}>
                {v === 'login' ? 'Sign in' : 'Create account'}
              </Tab>
            ))}
          </Tabs>

          <Body>
            <div>
              <Heading id="auth-modal-title">{copy.title}</Heading>
              <Subheading>{copy.subtitle}</Subheading>
            </div>
            {reason && !codeStep && (
              <Reason>
                <Icon name="heart" size={18} filled />
                {reason}
              </Reason>
            )}

            {!codeStep && (
              <>
                <GoogleButton enabled busy={googleBusy} onClick={continueWithGoogle} />
                {googleError && (
                  <FormError role="alert">
                    <Icon name="alert" size={18} /> {googleError}
                  </FormError>
                )}
                <Divider><span>or with email</span></Divider>
              </>
            )}

            {view === 'login' ? (
              <LoginForm onSuccess={handleSuccess} onCodeStep={setCodeStep} />
            ) : (
              <RegisterForm onSuccess={handleSuccess} onCodeStep={setCodeStep} />
            )}

            <Legal>
              By continuing you agree to EcoTrivia's terms of service and privacy policy.
            </Legal>
          </Body>
        </FormPane>
      </Split>
    </Modal>
  );
}
