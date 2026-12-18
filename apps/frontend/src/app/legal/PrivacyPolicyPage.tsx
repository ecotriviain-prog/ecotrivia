import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Container, GardenCorners, Heading, Icon, IconName } from '@/components';
import { PATHS } from '@/router/paths';
import { ContactLine, useSupportEmail } from './contact';
import { LegalHero } from './LegalHero';
import { Badge, Page } from './LegalPage.style';
import {
  Callout, Card, CardHead, Checks, Contact, Fact, Facts, MailButton, Partner, Partners, SideNote, Split, Stack, Trio,
} from './PrivacyPolicyPage.style';
import { FIXED_PAGE_META } from '@ecotrivia/shared-utility';
import { usePageMeta } from '@/hooks/usePageMeta';

export const PRIVACY_UPDATED = '18 December 2026';

const COLLECT: { icon: IconName; title: string; text: ReactNode }[] = [
  {
    icon: 'user', title: 'Your account',
    text: <>Your name, email address and mobile number. With Google sign-in, your name, email and profile photo from Google. Passwords are handled by our sign-in provider; we never see or store them.</>,
  },
  {
    icon: 'cart', title: 'Your orders',
    text: <>Delivery addresses and phone numbers, what you bought, coupons, gift messages, and each order’s history, including cancellations, returns and refunds.</>,
  },
  {
    icon: 'card', title: 'Payments',
    text: <>Paid on Razorpay’s secure page. We never see your card, UPI PIN or bank login; we keep only the payment reference and whether it succeeded or was refunded.</>,
  },
  {
    icon: 'returns', title: 'Returns and problems',
    text: <>Photos you upload to report a damaged item, and the UPI ID you give us for a cash-on-delivery refund.</>,
  },
  {
    icon: 'mail', title: 'Things you send us',
    text: <>Product reviews, garden-service enquiries, and your email address if you subscribe to our newsletter.</>,
  },
  {
    icon: 'pin', title: 'Your location (if you choose)',
    text: <>If you tap “use my location” or enter a PIN code, we use it to find your area and delivery times. It’s remembered on your device.</>,
  },
];

const USES = [
  'To create and secure your account and let you sign in.',
  'To take payment, pack, deliver, cancel, return or refund your orders, and to email you about them.',
  'To answer your questions, enquiries and complaints.',
  'To send our newsletter, only if you subscribed.',
  'To prevent fraud and misuse, and to meet our legal, tax and accounting duties.',
];

const PARTNERS: { icon: IconName; name: string; does: string }[] = [
  { icon: 'lock', name: 'Clerk', does: 'Runs sign-in and stores your login' },
  { icon: 'user', name: 'Google', does: 'Only if you sign in with Google' },
  { icon: 'card', name: 'Razorpay', does: 'Online payments and refunds' },
  { icon: 'dashboard', name: 'Amazon Web Services', does: 'Hosting, database, photos (including return photos) and our emails' },
  { icon: 'locate', name: 'OpenStreetMap', does: 'Your location to an address, when you ask' },
  { icon: 'truck', name: 'Courier partners', does: 'Name, address and phone, to deliver' },
];

/** What the store collects, why, who it shares it with, and how shoppers control it. */
export function PrivacyPolicyPage() {
  usePageMeta(FIXED_PAGE_META['/privacy-policy']);
  const email = useSupportEmail();
  return (
    <>
      <GardenCorners top={170} />
      <Container>
        <Page>
          <LegalHero title="Privacy policy" tagline="Your privacy matters to us" updated={PRIVACY_UPDATED}>
            EcoTrivia (“we”, “us”) runs the online garden store at ecotrivia.in. This policy explains what personal
            information we collect when you use the store, why we collect it, and the choices you have. By using the
            store you agree to this policy, together with our <Link to={PATHS.terms}>terms of service</Link>.
          </LegalHero>

          <Card $tint>
            <CardHead>
              <Badge aria-hidden><Icon name="leaf" size={26} /></Badge>
              <div>
                <Heading level={2} variant="titleLg">What we collect</Heading>
                <p>Only what we need to run your account and deliver your orders.</p>
              </div>
            </CardHead>
            <Facts>
              {COLLECT.map((c) => (
                <Fact key={c.title}>
                  <Icon name={c.icon} size={26} />
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                </Fact>
              ))}
            </Facts>
          </Card>

          <Card $tint>
            <Split>
              <Stack>
                <CardHead>
                  <Badge aria-hidden><Icon name="settings" size={26} /></Badge>
                  <div>
                    <Heading level={2} variant="titleLg">How we use it</Heading>
                    <p>We use your information:</p>
                  </div>
                </CardHead>
                <Checks>
                  {USES.map((u) => <li key={u}><Icon name="check" size={16} strokeWidth={2.6} /><span>{u}</span></li>)}
                </Checks>
              </Stack>
              <Callout>
                <Icon name="shield" size={40} />
                <p><strong>We do not sell</strong> your personal information, and we do not use advertising or tracking cookies.</p>
              </Callout>
            </Split>
          </Card>

          <Card $tint>
            <CardHead>
              <Badge aria-hidden><Icon name="users" size={26} /></Badge>
              <div>
                <Heading level={2} variant="titleLg">Who we share it with</Heading>
                <p>We share only what each service needs to do its job for us.</p>
              </div>
            </CardHead>
            <Partners>
                {PARTNERS.map((p) => (
                  <Partner key={p.name}>
                    <Icon name={p.icon} size={24} />
                    <strong>{p.name}</strong>
                    <p>{p.does}</p>
                  </Partner>
                ))}
            </Partners>
            <SideNote>
                Our servers are currently outside India (Amazon Web Services in Australia). We may also share information
                when the law requires it, for example with tax authorities or the police.
            </SideNote>
          </Card>

          <Trio>
            <SmallCard icon="cookie" title="Cookies and storage on your device">
              <p>
                Only what the store needs to work: sign-in cookies that keep you logged in, and small entries in your
                browser’s storage for your cart, recently viewed products, delivery PIN code and where you were on a page.
                Clearing them signs you out and empties a guest cart.
              </p>
            </SmallCard>
            <SmallCard icon="clock" title="How long we keep it">
              <p>
                Account details while your account is open. Order, payment and refund records as long as Indian tax and
                accounting law requires, even after an account is closed. Return photos and enquiries only as long as we
                need them for your request.
              </p>
            </SmallCard>
            <SmallCard icon="shield" title="Your choices and rights">
              <Checks>
                <li><Icon name="check" size={16} strokeWidth={2.6} /><span>See and update your details and saved addresses in <Link to={PATHS.accountSettings}>My Account</Link>.</span></li>
                <li><Icon name="check" size={16} strokeWidth={2.6} /><span>Ask for a copy of your information, or for it to be corrected.</span></li>
                <li><Icon name="check" size={16} strokeWidth={2.6} /><span>Ask us to delete your account (we keep only what the law requires).</span></li>
                <li><Icon name="check" size={16} strokeWidth={2.6} /><span>Stop the newsletter in <Link to={PATHS.accountSettings}>Account settings</Link>, or by asking us.</span></li>
                <li><Icon name="check" size={16} strokeWidth={2.6} /><span>Withdraw your consent at any time. This doesn’t affect what we did before.</span></li>
              </Checks>
              <p>To make a request, <ContactLine />. We will reply within 30 days.</p>
            </SmallCard>
          </Trio>

          <Trio>
            <SmallCard icon="lock" title="Security">
              <p>
                All traffic is encrypted (HTTPS), our database is reachable only from our own server, and only our team
                can see order details. If a breach ever affects your information, we will tell you and the authorities as
                the law requires.
              </p>
            </SmallCard>
            <SmallCard icon="users" title="Children">
              <p>The store is meant for adults. If you are under 18, please use it with a parent or guardian.</p>
            </SmallCard>
            <SmallCard icon="returns" title="Changes to this policy">
              <p>
                If we change this policy we will update the date at the top of this page. For important changes, we will
                also let account holders know by email.
              </p>
            </SmallCard>
          </Trio>

          <Contact>
            <Icon name="mail" size={44} />
            <div>
              <Heading level={2} variant="titleLg">Contact and grievances</Heading>
              <p>
                For questions or complaints about your personal information, <ContactLine />. We will acknowledge your
                complaint within 48 hours and try to resolve it within 30 days.
              </p>
            </div>
            <MailButton href={`mailto:${email}`}>Get in touch <Icon name="arrowRight" size={18} /></MailButton>
          </Contact>
        </Page>
      </Container>
    </>
  );
}

function SmallCard({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHead>
        <Badge $soft aria-hidden><Icon name={icon} size={24} /></Badge>
        <Heading level={2} variant="titleLg">{title}</Heading>
      </CardHead>
      {children}
    </Card>
  );
}
