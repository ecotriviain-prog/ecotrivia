import { formatPrice } from '@ecotrivia/shared-utility';
import { Link } from 'react-router-dom';
import { Container, Heading } from '@/components';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { ContactLine } from './contact';
import { Article, Updated } from './LegalPage.style';

export const TERMS_UPDATED = '18 December 2026';

/**
 * The rules for buying from the store. Delivery charges, the returns window and the plant guarantee
 * come from Store settings, so these terms never promise more than the store offers.
 */
export function TermsPage() {
  const settings = useStoreSettings();
  const fee = settings?.delivery.fee;
  const freeOver = settings?.delivery.freeOver;
  const returnsDays = settings?.returnsDays;
  const guaranteeDays = settings?.guaranteeDays;
  const returnFee = settings?.returnFee;
  return (
    <Container>
      <Article>
        <Heading level={1} variant="displaySm">Terms of service</Heading>
        <Updated>Last updated {TERMS_UPDATED}</Updated>
        <p>
          These terms apply when you use ecotrivia.in or buy from EcoTrivia (“we”, “us”). By using the store or placing
          an order you agree to them. Please also read our <Link to={PATHS.privacy}>privacy policy</Link>, which explains
          how we handle your personal information.
        </p>

        <Heading level={2} variant="titleLg">Your account</Heading>
        <ul>
          <li>You can browse without an account; you need one to place an order.</li>
          <li>Give us correct details, especially your name, phone number and delivery address.</li>
          <li>Keep your login safe. You are responsible for orders placed from your account.</li>
          <li>We may suspend accounts used for fraud, abuse or to break these terms.</li>
        </ul>

        <Heading level={2} variant="titleLg">Products and prices</Heading>
        <ul>
          <li>
            Plants are living things. Each one differs a little in size, shape and colour from the photos, which show the
            kind of plant you will receive. Some photos are by other photographers; see <Link to={PATHS.photoCredits}>photo credits</Link>.
          </li>
          <li>Prices are in Indian rupees (₹). The price you pay is the one shown at checkout.</li>
          <li>
            If a product is listed at a clearly wrong price, or turns out to be out of stock, we may cancel the order and
            refund you in full.
          </li>
          <li>Coupons follow the conditions shown with them and cannot be exchanged for cash.</li>
        </ul>

        <Heading level={2} variant="titleLg">Orders and payment</Heading>
        <ul>
          <li>Your order is confirmed when you receive our order confirmation email.</li>
          <li>
            You can pay online through Razorpay (UPI, cards, net banking or wallets) or, where offered, cash on delivery.
            Payments are handled by Razorpay; see our privacy policy.
          </li>
          <li>An online payment that is not completed within the payment window expires, and the order is not placed.</li>
        </ul>

        <Heading level={2} variant="titleLg">Delivery</Heading>
        <ul>
          {fee !== undefined && fee > 0 && (
            <li>
              Delivery costs {formatPrice(fee)}
              {freeOver !== undefined ? <>, and is free on orders of {formatPrice(freeOver)} or more.</> : '.'}
            </li>
          )}
          {fee === 0 && <li>Delivery is free.</li>}
          <li>Delivery dates shown at checkout are estimates. Couriers can be delayed by weather, holidays or local conditions.</li>
          <li>Please check your order when it arrives, and tell us quickly if anything is damaged or missing.</li>
        </ul>

        <Heading level={2} variant="titleLg">Cancelling an order</Heading>
        <p>
          You can cancel an order from My Orders until it has been shipped. If you paid online, the full amount is
          refunded automatically to the account you paid from. Banks usually take 5–7 working days to show it.
        </p>

        <Heading level={2} variant="titleLg">Returns, damaged items and refunds</Heading>
        <ul>
          {guaranteeDays !== undefined ? (
            <li>
              <strong>Live plants</strong> cannot be sent back. If a plant arrives damaged or dead, report it from My
              Orders with photos within {guaranteeDays} day{guaranteeDays === 1 ? '' : 's'} of delivery, and we will
              send a replacement or a refund.
            </li>
          ) : (
            <li><strong>Live plants</strong> cannot be sent back. If a plant arrives damaged, contact us with photos straight away.</li>
          )}
          {returnsDays !== undefined ? (
            <li>
              <strong>Other items</strong> (pots, tools, seeds, decor and so on) can be returned within {returnsDays} day
              {returnsDays === 1 ? '' : 's'} of delivery, unused and in their original packing.
              {returnFee ? <> For a change-of-mind return, a return fee of {formatPrice(returnFee)} is taken off the refund. Damaged or wrong items are returned free.</> : null}
            </li>
          ) : (
            <li><strong>Other items</strong> that arrive damaged or wrong: contact us and we will put it right.</li>
          )}
          <li>We review every request and tell you by email whether it is approved, with the reason if it is not.</li>
          <li>
            Refunds for online payments go back to the account you paid from. For cash-on-delivery orders, we send the
            refund to a UPI ID you give us.
          </li>
        </ul>

        <Heading level={2} variant="titleLg">Reviews and content you send us</Heading>
        <p>
          Reviews and photos you post must be your own honest experience and must not be offensive, misleading or
          someone else’s work. You let us show them on the store. We may hide content that breaks these rules.
        </p>

        <Heading level={2} variant="titleLg">Our content</Heading>
        <p>
          The store’s design, text, logo and our own photos belong to EcoTrivia. Please don’t copy them for commercial
          use without our permission. Photos by other photographers are used under their licences.
        </p>

        <Heading level={2} variant="titleLg">Our responsibility</Heading>
        <p>
          We take care to describe products accurately and to deliver them in good condition. Plant care results depend
          on light, water and climate, so we cannot promise how a plant will grow after delivery. As far as the law
          allows, our responsibility for any order is limited to the amount you paid for it. Nothing in these terms takes
          away your rights under Indian consumer law.
        </p>

        <Heading level={2} variant="titleLg">Changes to these terms</Heading>
        <p>
          We may update these terms; the date at the top shows the latest version. The terms in force when you place an
          order apply to that order.
        </p>

        <Heading level={2} variant="titleLg">Law and disputes</Heading>
        <p>
          These terms are governed by the laws of India. If something goes wrong, please contact us first. We will try
          to resolve it fairly.
        </p>

        <Heading level={2} variant="titleLg">Contact and grievances</Heading>
        <p>
          For help with an order or to make a complaint, <ContactLine />. We will acknowledge complaints within
          48 hours and try to resolve them within 30 days.
        </p>
      </Article>
    </Container>
  );
}
