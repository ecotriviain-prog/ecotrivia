import { Link } from 'react-router-dom';
import { Container, Heading } from '@/components';
import { PATHS } from '@/router/paths';
import { ContactLine } from './contact';
import { Article, Updated } from './LegalPage.style';

export const PRIVACY_UPDATED = '18 December 2026';

/** What the store collects, why, who it shares it with, and how shoppers control it. */
export function PrivacyPolicyPage() {
  return (
    <Container>
      <Article>
        <Heading level={1} variant="displaySm">Privacy policy</Heading>
        <Updated>Last updated {PRIVACY_UPDATED}</Updated>
        <p>
          EcoTrivia (“we”, “us”) runs the online garden store at ecotrivia.in. This policy explains what personal
          information we collect when you use the store, why we collect it, and the choices you have. By using the
          store you agree to this policy, together with our <Link to={PATHS.terms}>terms of service</Link>.
        </p>

        <Heading level={2} variant="titleLg">What we collect</Heading>
        <ul>
          <li>
            <strong>Your account:</strong> your name, email address and mobile number. If you sign in with Google, we
            receive your name, email address and profile photo from Google. Passwords are handled by our sign-in
            provider and are never seen or stored by us.
          </li>
          <li>
            <strong>Your orders:</strong> delivery addresses and phone numbers, what you bought, coupons used, gift
            messages, and the history of each order, including cancellations, returns and refunds.
          </li>
          <li>
            <strong>Payments:</strong> online payments are made on Razorpay’s secure page. We never see or store your
            card, UPI PIN or bank login details. We keep only the payment reference and whether it succeeded or was
            refunded.
          </li>
          <li>
            <strong>Returns and problems:</strong> photos you upload to report a damaged item, and, for cash-on-delivery
            refunds, the UPI ID you give us to send the money to.
          </li>
          <li>
            <strong>Things you send us:</strong> product reviews, garden-service enquiries, and your email address if you
            subscribe to our newsletter.
          </li>
          <li>
            <strong>Your location, only if you choose:</strong> if you tap “use my location” or enter a PIN code to check
            delivery, we use it to find your area and delivery times. Your PIN code and area are remembered on your device.
          </li>
        </ul>

        <Heading level={2} variant="titleLg">How we use it</Heading>
        <ul>
          <li>To create and secure your account and let you sign in.</li>
          <li>To take payment, pack, deliver, cancel, return or refund your orders, and to email you about them.</li>
          <li>To answer your questions, enquiries and complaints.</li>
          <li>To send our newsletter, only if you subscribed.</li>
          <li>To prevent fraud and misuse, and to meet our legal, tax and accounting duties.</li>
        </ul>
        <p>We do not sell your personal information, and we do not use advertising or tracking cookies.</p>

        <Heading level={2} variant="titleLg">Who we share it with</Heading>
        <p>We share only what each service needs to do its job for us:</p>
        <ul>
          <li><strong>Clerk</strong> runs sign-in and stores your login details.</li>
          <li><strong>Google</strong>, if you choose to sign in with Google.</li>
          <li><strong>Razorpay</strong> processes online payments and refunds.</li>
          <li>
            <strong>Amazon Web Services</strong> hosts the store and its database and sends our emails. These servers are
            currently located outside India (in Australia).
          </li>
          <li><strong>Backblaze</strong> stores photos, including any you upload with a return request.</li>
          <li><strong>OpenStreetMap (Nominatim)</strong> turns your location into an address, only when you ask for it.</li>
          <li><strong>Courier partners</strong> receive your name, delivery address and phone number to deliver your order.</li>
        </ul>
        <p>We may also share information when the law requires it, for example with tax authorities or the police.</p>

        <Heading level={2} variant="titleLg">Cookies and storage on your device</Heading>
        <p>
          We use only what the store needs to work: sign-in cookies that keep you logged in, and small entries in your
          browser’s storage for your cart, recently viewed products, delivery PIN code, and where you were on a page.
          You can clear these at any time in your browser settings; you will then be signed out and your guest cart
          will be emptied.
        </p>

        <Heading level={2} variant="titleLg">How long we keep it</Heading>
        <p>
          We keep your account details while your account is open. Order, payment and refund records are kept for as
          long as Indian tax and accounting law requires, even after an account is closed. Return photos and enquiries are
          kept only as long as we need them to deal with your request and any follow-up.
        </p>

        <Heading level={2} variant="titleLg">Your choices and rights</Heading>
        <ul>
          <li>See and update your name, phone, photo, password and saved addresses in <Link to={PATHS.accountSettings}>My Account</Link>.</li>
          <li>Ask us for a copy of the personal information we hold about you, or ask us to correct it.</li>
          <li>Ask us to delete your account. We will delete what we are not required by law to keep.</li>
          <li>Stop the newsletter at any time in <Link to={PATHS.accountSettings}>Account settings</Link>, or by asking us.</li>
          <li>Withdraw your consent at any time. This does not affect what we did before you withdrew it.</li>
        </ul>
        <p>To make any of these requests, <ContactLine />. We will reply within 30 days.</p>

        <Heading level={2} variant="titleLg">Security</Heading>
        <p>
          All traffic to the store is encrypted (HTTPS), our database is reachable only from our own server, and only
          our team can see order details. No system is perfectly secure, but if a breach ever affects your information,
          we will tell you and the authorities as the law requires.
        </p>

        <Heading level={2} variant="titleLg">Children</Heading>
        <p>The store is meant for adults. If you are under 18, please use it with a parent or guardian.</p>

        <Heading level={2} variant="titleLg">Changes to this policy</Heading>
        <p>
          If we change this policy we will update the date at the top of this page. For important changes, we will also
          let account holders know by email.
        </p>

        <Heading level={2} variant="titleLg">Contact and grievances</Heading>
        <p>
          For questions or complaints about your personal information, <ContactLine />. We will acknowledge your
          complaint within 48 hours and try to resolve it within 30 days.
        </p>
      </Article>
    </Container>
  );
}
