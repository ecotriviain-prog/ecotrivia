import type { AppliedCoupon, PaymentMethod, ShippingAddress } from '@ecotrivia/shared-utility';
import { formatPrice, INDIAN_STATES, isOnlinePayment } from '@ecotrivia/shared-utility';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTheme } from 'styled-components';
import { Button, Container, Field, Icon, Input, LoadError, PhoneInput, Select } from '@/components';
import { useAuth, useAuthModal, useCart, useDeliveryLocation } from '@/context';
import { usePaymentConfig } from '@/hooks/usePaymentConfig';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { newsletterApi, ordersApi } from '@/services';
import { CheckoutSummary, payable } from './components/checkout-summary';
import { CouponField } from './components/coupon-field';
import { DeliveryEstimate } from './components/delivery-estimate';
import { GiftNote } from './components/gift-note';
import { payForOrder } from './payForOrder';
import { CheckoutSkeleton } from './components/checkout-skeleton';
import {
  Aside, Check, Choice, Choices, Form, Layout, Problem, Section, SectionHead, Shipping, Small, SummaryBar, Three, Two,
} from './CheckoutPage.style';

const EMPTY_ADDRESS: ShippingAddress = {
  fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India',
};

/** UPI and card are paid online through Razorpay, shown only while the server has its keys. */
const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; hint?: string }[] = [
  { value: 'COD', label: 'Cash on delivery (COD)' },
  { value: 'UPI', label: 'UPI', hint: 'Google Pay, PhonePe, Paytm or any UPI app' },
  { value: 'CARD', label: 'Card, netbanking or wallet', hint: 'Secured by Razorpay' },
];

/**
 * Checkout laid out like Ugaoo's (a Shopify checkout): Contact, Delivery, Shipping method and Payment
 * on the left; the order summary on a grey panel to the right. Phones get an "Order summary ▾" bar
 * on top and the full summary with the button after the form.
 */
export function CheckoutPage() {
  const { cart, cartError, refresh } = useCart();
  const { user } = useAuth();
  const { openAuth } = useAuthModal();
  const navigate = useNavigate();
  const settings = useStoreSettings();
  const paymentConfig = usePaymentConfig();
  const theme = useTheme();
  const [email, setEmail] = useState(user?.email ?? '');
  const [news, setNews] = useState(false);
  // The "Delivering to" place (phone location or PIN) starts the city, state and PIN code.
  const { place } = useDeliveryLocation();
  const [address, setAddress] = useState<ShippingAddress>(() => ({
    ...EMPTY_ADDRESS,
    city: place?.city ?? '',
    state: INDIAN_STATES.find((s) => s.toLowerCase() === place?.state?.toLowerCase()) ?? '',
    postalCode: place?.postalCode ?? '',
  }));
  const [payment, setPayment] = useState<PaymentMethod>('COD');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  const [coupon, setCoupon] = useState<AppliedCoupon>();
  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [summaryOpen, setSummaryOpen] = useState(false);

  // Signing in (here or in another tab) fills what's still blank.
  useEffect(() => {
    if (!user) return;
    setEmail((e) => e || user.email);
    setAddress((a) => ({
      ...a,
      fullName: a.fullName || user.name || '',
      phone: a.phone || (user.phone ?? '').replace(/\D/g, '').slice(-10),
    }));
  }, [user]);

  if (!cart && cartError) {
    return <Container><LoadError title="We couldn't load your cart" error={cartError} onRetry={() => void refresh().catch(() => undefined)} /></Container>;
  }
  if (!cart) return <CheckoutSkeleton />;
  if (cart.items.length === 0) return <Navigate to={PATHS.cart} replace />;

  const set = (key: keyof ShippingAddress) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setAddress((a) => ({ ...a, [key]: e.target.value }));
  const total = payable(cart, coupon);
  const options = PAYMENT_OPTIONS.filter((o) => !isOnlinePayment(o.value) || paymentConfig?.online);
  const online = isOnlinePayment(payment);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(undefined);
    try {
      const order = await ordersApi.place({
        cartId: cart.id,
        email,
        paymentMethod: payment,
        shippingAddress: { ...address, line2: address.line2 || undefined },
        couponCode: coupon?.code,
        giftMessage: settings?.giftNotes && isGift ? giftMessage : undefined,
      });
      // Only when ticked; a failed sign-up never gets in the way of the order.
      if (news) void newsletterApi.subscribe({ email, source: 'CHECKOUT' }).catch(() => undefined);
      // Online: the order is saved (stock held); pay now, or later from the order page.
      // A payment problem is shown there, since the order already exists.
      let paymentError: string | undefined;
      if (isOnlinePayment(order.paymentMethod)) {
        try {
          const paid = await payForOrder(order.id, order.paymentMethod, theme.colors.primary);
          if (!paid.paid) paymentError = paid.error;
        } catch (err) {
          paymentError = (err as Error).message;
        }
      }
      // Leave checkout first: an emptied cart here would bounce the shopper to the cart page.
      navigate(PATHS.orderSuccess(order.id), { replace: true, state: paymentError ? { paymentError } : undefined });
      void refresh();
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  };

  const couponField = (
    <CouponField cartId={cart.id} coupon={coupon} onChange={(c) => { setCoupon(c); setError(undefined); }} disabled={submitting} />
  );

  return (
    <Container>
      <SummaryBar>
        <button type="button" aria-expanded={summaryOpen} aria-controls="summary-fold" onClick={() => setSummaryOpen((o) => !o)}>
          {summaryOpen ? 'Hide order summary' : 'Order summary'} <Icon name={summaryOpen ? 'chevronUp' : 'chevronDown'} size={16} />
          <strong>{formatPrice(total)}</strong>
        </button>
        {summaryOpen && <div id="summary-fold"><CheckoutSummary cart={cart} coupon={coupon} /></div>}
      </SummaryBar>

      <Layout>
        <Form id="checkout" onSubmit={handleSubmit} aria-label="Checkout">
          <Section aria-labelledby="co-contact">
            <SectionHead>
              <h2 id="co-contact">Contact</h2>
              {!user && <button type="button" onClick={() => openAuth('login', PATHS.checkout)}>Sign in</button>}
            </SectionHead>
            <Field>Email<Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            <Check>
              <input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} />
              Email me with news and offers
            </Check>
          </Section>

          <Section aria-labelledby="co-delivery">
            <SectionHead><h2 id="co-delivery">Delivery</h2></SectionHead>
            <Field>
              Country / region
              <Select value="India" onChange={() => undefined} aria-describedby="co-country-note"><option>India</option></Select>
            </Field>
            <Small id="co-country-note">We deliver within India only.</Small>
            <Two>
              <Field>Full name<Input required minLength={2} autoComplete="name" value={address.fullName} onChange={set('fullName')} /></Field>
              <Field>
                Phone
                <PhoneInput required value={address.phone} onChange={(phone) => setAddress((a) => ({ ...a, phone }))} aria-label="Phone" />
              </Field>
            </Two>
            <Field>Address<Input required minLength={3} autoComplete="address-line1" placeholder="House number, street" value={address.line1} onChange={set('line1')} /></Field>
            <Field>Apartment, landmark, etc. (optional)<Input autoComplete="address-line2" value={address.line2} onChange={set('line2')} /></Field>
            <Three>
              <Field>City<Input required autoComplete="address-level2" value={address.city} onChange={set('city')} /></Field>
              <Field>
                State
                <Select required autoComplete="address-level1" value={address.state} onChange={set('state')}>
                  <option value="" disabled>Choose…</option>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
              </Field>
              <Field>
                PIN code
                <Input required inputMode="numeric" autoComplete="postal-code" pattern="[1-9][0-9]{5}" maxLength={6} title="6-digit PIN code"
                  value={address.postalCode} onChange={(e) => setAddress((a) => ({ ...a, postalCode: e.target.value.replace(/\D/g, '').slice(0, 6) }))} />
              </Field>
            </Three>
            {settings?.giftNotes && (
              <GiftNote isGift={isGift} onGiftChange={setIsGift} message={giftMessage} onMessageChange={setGiftMessage} />
            )}
          </Section>

          <Section aria-labelledby="co-shipping">
            <SectionHead><h2 id="co-shipping">Shipping method</h2></SectionHead>
            <Shipping>
              <div>
                <span>Standard delivery</span>
                <strong>{cart.shipping === 0 ? 'Free' : formatPrice(cart.shipping)}</strong>
              </div>
              {settings?.estimate && <DeliveryEstimate plan={settings.estimate} pin={address.postalCode} />}
            </Shipping>
          </Section>

          <Section aria-labelledby="co-payment">
            <SectionHead><h2 id="co-payment">Payment</h2></SectionHead>
            <Choices role="radiogroup" aria-labelledby="co-payment">
              {options.map((o) => (
                <Choice key={o.value} $checked={payment === o.value}>
                  <input type="radio" name="payment" value={o.value} checked={payment === o.value} onChange={() => setPayment(o.value)} />
                  <span>{o.label}{o.hint && <small>{o.hint}</small>}</span>
                </Choice>
              ))}
            </Choices>
          </Section>
        </Form>

        <Aside aria-labelledby="co-summary">
          <h2 id="co-summary">Order summary</h2>
          <CheckoutSummary cart={cart} coupon={coupon} couponField={couponField} />
          {error && <Problem role="alert"><Icon name="alert" size={18} /> {error}</Problem>}
          <Button type="submit" form="checkout" size="lg" fullWidth disabled={submitting}>
            {submitting ? (online ? 'Waiting for payment…' : 'Placing order…') : `${online ? 'Pay' : 'Place order'} · ${formatPrice(total)}`}
          </Button>
        </Aside>
      </Layout>
    </Container>
  );
}
