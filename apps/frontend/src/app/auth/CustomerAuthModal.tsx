import { useNavigate } from 'react-router-dom';
import { BrandLogo, Icon, IconName, Modal } from '@/components';
import { AuthView, useAuthModal } from '@/context';
import { GoogleButton } from './components/google-button';
import { LoginForm } from './components/login-form';
import { RegisterForm } from './components/register-form';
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

/** Customer sign-in / sign-up dialog. Opened from anywhere via useAuthModal().openAuth(). */
export function CustomerAuthModal() {
  const { view, redirectTo, setView, closeAuth } = useAuthModal();
  const navigate = useNavigate();
  if (!view) return null;

  const handleSuccess = () => {
    closeAuth();
    if (redirectTo) navigate(redirectTo, { replace: true });
  };

  return (
    <Modal open onClose={closeAuth} labelledBy="auth-modal-title" size="lg">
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
          <Tabs role="tablist" aria-label="Account">
            {(['login', 'register'] as AuthView[]).map((v) => (
              <Tab key={v} role="tab" type="button" aria-selected={view === v} onClick={() => setView(v)}>
                {v === 'login' ? 'Sign in' : 'Create account'}
              </Tab>
            ))}
          </Tabs>

          <Body>
            <div>
              <Heading id="auth-modal-title">{COPY[view].title}</Heading>
              <Subheading>{COPY[view].subtitle}</Subheading>
            </div>

            <GoogleButton />
            <Divider><span>or with email</span></Divider>

            {view === 'login' ? <LoginForm onSuccess={handleSuccess} /> : <RegisterForm onSuccess={handleSuccess} />}

            <Legal>
              By continuing you agree to EcoTrivia's terms of service and privacy policy.
            </Legal>
          </Body>
        </FormPane>
      </Split>
    </Modal>
  );
}
