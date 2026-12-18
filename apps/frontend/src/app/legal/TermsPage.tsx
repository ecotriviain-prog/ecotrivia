import { formatPrice } from '@ecotrivia/shared-utility';
import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Container, DECOR, GardenCorners, Heading, Icon, IconName } from '@/components';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { ContactLine } from './contact';
import { LegalHero } from './LegalHero';
import { Badge, Page } from './LegalPage.style';
import { Card, Grid, Leaf, Points } from './TermsPage.style';
import { FIXED_PAGE_META } from '@ecotrivia/shared-utility';
import { usePageMeta } from '@/hooks/usePageMeta';

export const TERMS_UPDATED = '18 December 2026';

/**
 * The rules for buying from the store. Delivery charges, the returns window and the plant guarantee
 * come from Store settings, so these terms never promise more than the store offers.
 */
export function TermsPage() {
  usePageMeta(FIXED_PAGE_META['/terms']);
  const settings = useStoreSettings();
  const fee = settings?.delivery.fee;
  const freeOver = settings?.delivery.freeOver;
  const returnsDays = settings?.returnsDays;
  const guaranteeDays = settings?.guaranteeDays;
  const returnFee = settings?.returnFee;
  const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`;
  return (
    <>
      <GardenCorners top={170} />
      <Container>
        <Page>
          <LegalHero title="Terms of service" tagline="Know the terms. Grow with confidence." updated={TERMS_UPDATED}>
            These terms apply when you use ecotrivia.in or buy from EcoTrivia (“we”, “us”). By using the store or placing
            an order you agree to them. Please also read our <Link to={PATHS.privacy}>privacy policy</Link>, which
            explains how we handle your personal information.
          </LegalHero>

          <Grid>
            <Term n={1} icon="user" title="Your account">
              <Point>You can browse without an account; you need one to place an order.</Point>
              <Point>Give us correct details, especially your name, phone number and delivery address.</Point>
              <Point>Keep your login safe. You are responsible for orders placed from your account.</Point>
              <Point>We may suspend accounts used for fraud, abuse or to break these terms.</Point>
            </Term>

            <Term n={2} icon="box" title="Products and prices">
              <Point>
                Plants are living things. Each one differs a little in size, shape and colour from the photos, which show
                the kind of plant you will receive. Some photos are by other photographers;
                see <Link to={PATHS.photoCredits}>photo credits</Link>.
              </Point>
              <Point>Prices are in Indian rupees (₹). The price you pay is the one shown at checkout.</Point>
              <Point>If a product is listed at a clearly wrong price, or turns out to be out of stock, we may cancel the order and refund you in full.</Point>
              <Point>Coupons follow the conditions shown with them and cannot be exchanged for cash.</Point>
            </Term>

            <Term n={3} icon="card" title="Orders and payment">
              <Point>Your order is confirmed when you receive our order confirmation email.</Point>
              <Point>
                You can pay online through Razorpay (UPI, cards, net banking or wallets) or, where offered, cash on
                delivery. Payments are handled by Razorpay; see our <Link to={PATHS.privacy}>privacy policy</Link>.
              </Point>
              <Point>An online payment that is not completed within the payment window expires, and the order is not placed.</Point>
            </Term>

            <Term n={4} icon="truck" title="Delivery">
              {fee !== undefined && fee > 0 && (
                <Point>
                  Delivery costs {formatPrice(fee)}
                  {freeOver !== undefined ? <>, and is free on orders of {formatPrice(freeOver)} or more.</> : '.'}
                </Point>
              )}
              {fee === 0 && <Point>Delivery is free.</Point>}
              <Point>Delivery dates shown at checkout are estimates. Couriers can be delayed by weather, holidays or local conditions.</Point>
              <Point>Please check your order when it arrives, and tell us quickly if anything is damaged or missing.</Point>
            </Term>

            <Term n={5} icon="close" title="Cancelling an order">
              <Point>
                You can cancel an order from My Orders until it has been shipped. If you paid online, the full amount is
                refunded automatically to the account you paid from. Banks usually take 5–7 working days to show it.
              </Point>
            </Term>

            <Term n={6} icon="returns" title="Returns, damaged items and refunds">
              {guaranteeDays !== undefined ? (
                <Point>
                  Live plants cannot be sent back. If a plant arrives damaged or dead, report it from My Orders with photos
                  within {days(guaranteeDays)} of delivery, and we will send a replacement or a refund.
                </Point>
              ) : (
                <Point>Live plants cannot be sent back. If a plant arrives damaged, contact us with photos straight away.</Point>
              )}
              {returnsDays !== undefined ? (
                <Point>
                  Other items (pots, tools, seeds, decor and so on) can be returned within {days(returnsDays)} of
                  delivery, unused and in their original packing.
                  {returnFee ? <> For a change-of-mind return, a return fee of {formatPrice(returnFee)} is taken off the refund. Damaged or wrong items are returned free.</> : null}
                </Point>
              ) : (
                <Point>Other items that arrive damaged or wrong: contact us and we will put it right.</Point>
              )}
              <Point>We review every request and tell you by email whether it is approved, with the reason if it is not.</Point>
              <Point>Refunds for online payments go back to the account you paid from. For cash-on-delivery orders, we send the refund to a UPI ID you give us.</Point>
            </Term>

            <Term n={7} icon="star" title="Reviews and content you send us">
              <Point>
                Reviews and photos you post must be your own honest experience and must not be offensive, misleading or
                someone else’s work. You let us show them on the store. We may hide content that breaks these rules.
              </Point>
            </Term>

            <Term n={8} icon="image" title="Our content">
              <Point>
                The store’s design, text, logo and our own photos belong to EcoTrivia. Please don’t copy them for
                commercial use without our permission. Photos by other photographers are used under their licences.
              </Point>
            </Term>

            <Term n={9} icon="shield" title="Our responsibility">
              <Point>
                We take care to describe products accurately and to deliver them in good condition. Plant care results
                depend on light, water and climate, so we cannot promise how a plant will grow after delivery.
              </Point>
              <Point>
                As far as the law allows, our responsibility for any order is limited to the amount you paid for it.
                Nothing in these terms takes away your rights under Indian consumer law.
              </Point>
            </Term>

            <Term n={10} icon="edit" title="Changes to these terms">
              <Point>
                We may update these terms; the date at the top shows the latest version. The terms in force when you
                place an order apply to that order.
              </Point>
            </Term>

            <Term n={11} icon="scale" title="Law and disputes">
              <Point>
                These terms are governed by the laws of India. If something goes wrong, please contact us first. We will
                try to resolve it fairly.
              </Point>
            </Term>

            <Term n={12} icon="mail" title="Contact and grievances">
              <Point>
                For help with an order or to make a complaint, <ContactLine />. We will acknowledge complaints within
                48 hours and try to resolve them within 30 days.
              </Point>
            </Term>
          </Grid>
        </Page>
      </Container>
    </>
  );
}

/** One numbered card: round icon, "n. Title", then its points. */
function Term({ n, icon, title, children }: { n: number; icon: IconName; title: string; children: ReactNode }) {
  return (
    <Card aria-labelledby={`term-${n}`}>
      <Leaf src={DECOR.leaf} alt="" aria-hidden />
      <Badge aria-hidden><Icon name={icon} size={26} /></Badge>
      <div>
        <Heading level={2} variant="titleLg" id={`term-${n}`}>{n}. {title}</Heading>
        <Points>{children}</Points>
      </div>
    </Card>
  );
}

/** One point, with a small green leaf for a bullet. */
function Point({ children }: { children: ReactNode }) {
  return <li><Icon name="leaf" size={14} strokeWidth={2.2} /><span>{children}</span></li>;
}
