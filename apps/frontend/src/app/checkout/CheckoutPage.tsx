import type { PaymentMethod, SavedAddress, ShippingAddress } from '@ecotrivia/shared-utility';
import type { ReactNode } from 'react';
import { formatPrice, INDIAN_STATES, isOnlinePayment, sameAddress, toShippingAddress } from '@ecotrivia/shared-utility';
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTheme } from 'styled-components';
import { Button, Container, DECOR, Field, GardenCorners, GardenGround, Icon, IconName, Input, LoadError, PhoneInput, Select } from '@/components';
import { useAuth, useAuthModal, useCart, useDeliveryLocation } from '@/context';
import { useSavedCoupon } from '@/hooks/useSavedCoupon';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePaymentConfig } from '@/hooks/usePaymentConfig';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { addressesApi, newsletterApi, ordersApi } from '@/services';
import { AddressPicker, NEW_ADDRESS } from './components/address-picker';
import { ParcelArt, ShieldArt } from './components/checkout-art';
import { CheckoutSummary, payable } from './components/checkout-summary';
import { CheckoutSteps } from './components/checkout-steps';
import { CouponField } from './components/coupon-field';
import { DeliveryEstimate } from './components/delivery-estimate';
import { GiftNote } from './components/gift-note';
import { payForOrder } from './payForOrder';
import { CheckoutSkeleton } from './components/checkout-skeleton';
import {
  Aside, Banner, Check, Choice, ChoiceIcon, Choices, Chips, CouponBox, Flag, Form, GrandNote, Lead, Layout, Note, Panel, PayHero, Problem,
  Secure, Section, SectionHead, Shipping, ShipRow, StepActions, SummaryBar, SummaryBody, Three, Tick, TrustStrip, Two,
} from './CheckoutPage.style';

const EMPTY_ADDRESS: ShippingAddress = {
  fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India',
};

/**
 * Like big Indian shops: online ways first (paid through Razorpay, shown only while the server has its
 * keys), UPI picked by default, and cash on delivery last.
 */
const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; hint: string; icon: IconName; badge?: string; chips?: string[] }[] = [
  { value: 'UPI', label: 'UPI', hint: 'Pay instantly from any UPI app', icon: 'mobile', badge: 'Recommended', chips: ['Google Pay', 'PhonePe', 'Paytm', 'BHIM'] },
  { value: 'CARD', label: 'Credit / debit card', hint: 'All major cards, secured by Razorpay', icon: 'card', chips: ['VISA', 'Mastercard', 'RuPay'] },
  { value: 'NETBANKING', label: 'Net banking', hint: 'Pay from your bank account', icon: 'bank', chips: ['SBI', 'HDFC', 'ICICI', 'Axis', '+ more'] },
  { value: 'WALLET', label: 'Wallet', hint: 'Pay with a mobile wallet', icon: 'wallet' },
  { value: 'COD', label: 'Cash on delivery', hint: 'Pay in cash when your order arrives', icon: 'cash' },
];

/**
 * Checkout. Wide screens: one card with Contact, Delivery, Shipping and Payment on the left, the order
 * summary (green leafy banner) on the right. Phones and tablets: two steps, Contact & Delivery, then
 * Continue to Payment; an "Order summary ▾" bar stays on top of both.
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
  // UPI unless the shopper picks something else (cash on delivery while online payments are off).
  const [picked, setPayment] = useState<PaymentMethod>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  // A code applied on the cart page carries over.
  const [coupon, setCoupon] = useSavedCoupon(cart ?? undefined);
  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [summaryOpen, setSummaryOpen] = useState(false);
  // Phones and tablets split checkout in two steps; wide screens show everything at once.
  const stepped = useMediaQuery('(max-width: 900px)');
  const [step, setStep] = useState<1 | 2>(1);
  const formRef = useRef<HTMLFormElement>(null);
  // Signed-in shoppers pick from their saved addresses (default first) or type a new one, saved for next time.
  const [saved, setSaved] = useState<SavedAddress[]>();
  const [choice, setChoice] = useState<string>(NEW_ADDRESS);
  const [saveNew, setSaveNew] = useState(true);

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

  // Load the saved addresses once signed in, and start with the default.
  useEffect(() => {
    if (!user) {
      setSaved(undefined);
      setChoice(NEW_ADDRESS);
      return;
    }
    let live = true;
    addressesApi.list().then((list) => {
      if (!live) return;
      setSaved(list);
      const first = list.find((a) => a.isDefault) ?? list[0];
      if (first) {
        setChoice(first.id);
        setAddress(toShippingAddress(first));
      }
    }).catch(() => undefined);
    return () => {
      live = false;
    };
  }, [user?.id]);

  const chooseAddress = (value: string) => {
    setChoice(value);
    const a = saved?.find((x) => x.id === value);
    setAddress(a ? toShippingAddress(a) : {
      ...EMPTY_ADDRESS,
      fullName: user?.name ?? '',
      phone: (user?.phone ?? '').replace(/\D/g, '').slice(-10),
    });
  };
  const typing = choice === NEW_ADDRESS;

  if (!cart && cartError) {
    return <Container><LoadError title="We couldn't load your cart" error={cartError} onRetry={() => void refresh().catch(() => undefined)} /></Container>;
  }
  if (!cart) return <CheckoutSkeleton />;
  if (cart.items.length === 0) return <Navigate to={PATHS.cart} replace />;

  const set = (key: keyof ShippingAddress) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setAddress((a) => ({ ...a, [key]: e.target.value }));
  const total = payable(cart, coupon);
  const payment: PaymentMethod = picked ?? (paymentConfig?.online ? 'UPI' : 'COD');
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
      // A new address is kept for next time (unless unticked, or it's one they already have).
      if (user && typing && saveNew && !saved?.some((a) => sameAddress(a, address))) {
        const { country: _india, ...rest } = address;
        void addressesApi.create({ ...rest, label: 'Home', line2: address.line2 || undefined }).catch(() => undefined);
      }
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
      setCoupon(undefined);
      // Leave checkout first: an emptied cart here would bounce the shopper to the cart page.
      navigate(PATHS.orderSuccess(order.id), { replace: true, state: paymentError ? { paymentError } : undefined });
      void refresh();
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  };

  const couponField = (
    <CouponBox>
      <CouponField cartId={cart.id} coupon={coupon} onChange={(c) => { setCoupon(c); setError(undefined); }} disabled={submitting} />
    </CouponBox>
  );

  const showDetails = !stepped || step === 1;
  const showPayment = !stepped || step === 2;
  const goTo = (next: 1 | 2) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  /** Phones: check the details are filled in before moving on to payment. */
  const continueToPayment = () => {
    if (formRef.current?.reportValidity()) goTo(2);
  };

  const sectionHead = (icon: IconName, id: string, title: string, sub: string, extra?: ReactNode) => (
    <SectionHead>
      <i aria-hidden><Icon name={icon} size={22} /></i>
      <div>
        <h2 id={id}>{title}</h2>
        <p>{sub}</p>
      </div>
      {extra}
    </SectionHead>
  );

  return (
    <>
      <GardenCorners />
      <Container>
        <CheckoutSteps current={stepped ? step : 1} />
        <SummaryBar>
          <button type="button" aria-expanded={summaryOpen} aria-controls="summary-fold" onClick={() => setSummaryOpen((o) => !o)}>
            <Icon name="bag" size={18} />
            {summaryOpen ? 'Hide order summary' : 'Order summary'} <Icon name={summaryOpen ? 'chevronUp' : 'chevronDown'} size={16} />
            <strong>{formatPrice(total)}</strong>
          </button>
          {summaryOpen && <div id="summary-fold"><CheckoutSummary cart={cart} coupon={coupon} /></div>}
        </SummaryBar>

        <Layout>
          <Form id="checkout" ref={formRef} onSubmit={handleSubmit} aria-label="Checkout" noValidate={false}>
            <Panel>
            {showDetails && (
              <>
                <Section aria-labelledby="co-contact">
                  {sectionHead('mail', 'co-contact', 'Contact', 'We’ll send your order updates here',
                    !user && <button type="button" onClick={() => openAuth('login', PATHS.checkout)}>Sign in</button>)}
                  <Field>
                    <span className="visually-hidden">Email</span>
                    <Lead><Icon name="mail" size={18} /><Input type="email" required autoComplete="email" placeholder="Email address" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} /></Lead>
                  </Field>
                  <Check>
                    <input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} />
                    Email me with news and offers
                  </Check>
                </Section>

                <Section aria-labelledby="co-delivery">
                  {sectionHead('pin', 'co-delivery', 'Delivery', 'Where should we deliver your order?')}
                  {!!saved?.length && <AddressPicker addresses={saved} value={choice} onChange={chooseAddress} />}
                  {typing && (
                    <>
                      <Field>
                        <span className="visually-hidden">Country / region</span>
                        <Lead><Flag aria-hidden>🇮🇳</Flag><Select value="India" onChange={() => undefined} aria-label="Country / region" aria-describedby="co-country-note"><option>India</option></Select></Lead>
                      </Field>
                      <Note id="co-country-note"><Icon name="check" size={14} strokeWidth={2.4} /> We deliver within India only.</Note>
                      <Two>
                        <Field>Full name<Lead><Icon name="user" size={18} /><Input required minLength={2} autoComplete="name" placeholder="Your name" value={address.fullName} onChange={set('fullName')} /></Lead></Field>
                        <Field>
                          Phone
                          <PhoneInput required value={address.phone} onChange={(phone) => setAddress((a) => ({ ...a, phone }))} aria-label="Phone" />
                        </Field>
                      </Two>
                      <Field>
                        Address
                        <Lead><Icon name="home" size={18} /><Input required minLength={3} autoComplete="address-line1" placeholder="House number, street, area" value={address.line1} onChange={set('line1')} /></Lead>
                        <Lead><Icon name="box" size={18} /><Input autoComplete="address-line2" placeholder="Apartment, landmark, etc. (optional)" aria-label="Apartment, landmark, etc. (optional)" value={address.line2} onChange={set('line2')} /></Lead>
                      </Field>
                      <Three>
                        <Field>City<Lead><Icon name="locate" size={18} /><Input required autoComplete="address-level2" placeholder="City" value={address.city} onChange={set('city')} /></Lead></Field>
                        <Field>
                          State
                          <Select required autoComplete="address-level1" value={address.state} onChange={set('state')}>
                            <option value="" disabled>Choose…</option>
                            {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </Select>
                        </Field>
                        <Field>
                          PIN code
                          <Lead><Icon name="pin" size={18} /><Input required inputMode="numeric" autoComplete="postal-code" pattern="[1-9][0-9]{5}" maxLength={6} title="6-digit PIN code" placeholder="6 digits"
                            value={address.postalCode} onChange={(e) => setAddress((a) => ({ ...a, postalCode: e.target.value.replace(/\D/g, '').slice(0, 6) }))} /></Lead>
                        </Field>
                      </Three>
                      {user && (
                        <Check>
                          <input type="checkbox" checked={saveNew} onChange={(e) => setSaveNew(e.target.checked)} />
                          Save this address to my account for next time
                        </Check>
                      )}
                    </>
                  )}
                  {settings?.giftNotes && (
                    <GiftNote isGift={isGift} onGiftChange={setIsGift} message={giftMessage} onMessageChange={setGiftMessage} />
                  )}
                </Section>

                <Section aria-labelledby="co-shipping">
                  {sectionHead('truck', 'co-shipping', 'Shipping method', 'Choose how you want your order delivered')}
                  <ShipRow>
                    <Shipping>
                      <div>
                        <Tick $checked aria-hidden><Icon name="check" size={13} strokeWidth={2.8} /></Tick>
                        <span>Standard delivery</span>
                        <strong>{cart.shipping === 0 ? 'Free' : formatPrice(cart.shipping)}</strong>
                      </div>
                      {settings?.estimate && <DeliveryEstimate plan={settings.estimate} pin={address.postalCode} />}
                    </Shipping>
                    <ParcelArt size={110} />
                  </ShipRow>
                </Section>

                {stepped && (
                  <StepActions>
                    <Button type="button" size="lg" fullWidth endIcon="arrowRight" onClick={continueToPayment}>Continue to Payment</Button>
                  </StepActions>
                )}
              </>
            )}

            {showPayment && (
              <>
                {stepped && (
                  <PayHero>
                    <ShieldArt size={130} />
                    <div>
                      <h2>Choose your payment method</h2>
                      <p>Your payment details are secure and encrypted</p>
                      <button type="button" onClick={() => goTo(1)}><Icon name="arrowLeft" size={14} /> Edit contact &amp; delivery</button>
                    </div>
                  </PayHero>
                )}
                <Section aria-labelledby="co-payment">
                  {!stepped && sectionHead('card', 'co-payment', 'Payment', 'Select your preferred payment method')}
                  {stepped && <h2 id="co-payment" className="visually-hidden">Payment</h2>}
                  <Choices role="radiogroup" aria-labelledby="co-payment" $count={options.length}>
                    {options.map((o) => (
                      <Choice key={o.value} $checked={payment === o.value}>
                        <input type="radio" name="payment" value={o.value} checked={payment === o.value} onChange={() => setPayment(o.value)} />
                        <Tick $checked={payment === o.value} aria-hidden>{payment === o.value && <Icon name="check" size={13} strokeWidth={2.8} />}</Tick>
                        <ChoiceIcon $checked={payment === o.value}><Icon name={o.icon} size={22} /></ChoiceIcon>
                        <span>
                          <strong>{o.label}{o.badge && <mark>{o.badge}</mark>}</strong>
                          <small>{o.hint}</small>
                        </span>
                        {o.chips && <Chips>{o.chips.map((n) => <em key={n}>{n}</em>)}</Chips>}
                      </Choice>
                    ))}
                  </Choices>
                  {stepped && (
                    <TrustStrip>
                      <li><Icon name="shield" size={20} /> Secure payments</li>
                      <li><Icon name="lock" size={20} /> Encrypted details</li>
                      <li><Icon name="mail" size={20} /> Email updates</li>
                    </TrustStrip>
                  )}
                </Section>
              </>
            )}
            </Panel>
          </Form>

          {showPayment && (
            <Aside aria-labelledby="co-summary">
              <Banner aria-hidden>
                <img src={DECOR.corner} alt="" />
                <div><strong>EcoTrivia</strong><span>Greener Tomorrow, Together</span></div>
                <img src={DECOR.corner} alt="" />
              </Banner>
              <SummaryBody>
                <h2 id="co-summary">Order summary</h2>
                <CheckoutSummary cart={cart} coupon={coupon} couponField={couponField} />
                {error && <Problem role="alert"><Icon name="alert" size={18} /> {error}</Problem>}
                <Button type="submit" form="checkout" size="lg" fullWidth disabled={submitting} startIcon="lock" endIcon={submitting ? undefined : 'arrowRight'}>
                  {submitting ? (online ? 'Waiting for payment…' : 'Placing order…') : `${online ? 'Pay' : 'Place order'} · ${formatPrice(total)}`}
                </Button>
                <Secure><Icon name="shield" size={16} /> Your information is secure and encrypted</Secure>
                {online && <GrandNote>Powered by Razorpay</GrandNote>}
              </SummaryBody>
            </Aside>
          )}
        </Layout>
      </Container>
      <GardenGround />
    </>
  );
}
