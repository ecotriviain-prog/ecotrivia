import type { AppliedCoupon, PaymentMethod, ShippingAddress } from '@ecotrivia/shared-utility';
import { ChangeEvent, FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button, Container, Field, FormError, FormRow, Heading, Icon, Input, Loader, RadioCard } from '@/components';
import { useAuth, useCart } from '@/context';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { ordersApi } from '@/services';
import { Layout } from '../cart/CartPage.style';
import { OrderSummary } from '../cart/components/order-summary';
import { CouponField } from './components/coupon-field';
import { DeliveryEstimate } from './components/delivery-estimate';
import { GiftNote } from './components/gift-note';
import { Form, Legend, PaymentOptions, Section, StepNumber } from './CheckoutPage.style';

const EMPTY_ADDRESS: ShippingAddress = {
  fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India',
};

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: 'COD', label: 'Cash on delivery' },
  { value: 'UPI', label: 'UPI' },
  { value: 'CARD', label: 'Credit / debit card' },
];

export function CheckoutPage() {
  const { cart, refresh } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(user?.email ?? '');
  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [payment, setPayment] = useState<PaymentMethod>('COD');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  const [coupon, setCoupon] = useState<AppliedCoupon>();
  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const settings = useStoreSettings();

  if (!cart) return <Loader />;
  if (cart.items.length === 0) return <Navigate to={PATHS.cart} replace />;

  const set = (key: keyof ShippingAddress) => (e: ChangeEvent<HTMLInputElement>) =>
    setAddress((a) => ({ ...a, [key]: e.target.value }));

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
      // Leave checkout first: an emptied cart here would bounce the shopper to the cart page.
      navigate(PATHS.orderSuccess(order.id), { replace: true });
      void refresh();
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <Container>
      <Layout>
        <Heading level={1} variant="displaySm">Checkout</Heading>
        <Form id="checkout" onSubmit={handleSubmit}>
          <Section>
            <Legend><StepNumber>1</StepNumber> Contact</Legend>
            <Field>Email<Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          </Section>

          <Section>
            <Legend><StepNumber>2</StepNumber> Shipping address</Legend>
            <FormRow>
              <Field>Full name<Input required autoComplete="name" value={address.fullName} onChange={set('fullName')} /></Field>
              <Field>Phone<Input type="tel" required autoComplete="tel" value={address.phone} onChange={set('phone')} /></Field>
            </FormRow>
            <Field>Address line 1<Input required autoComplete="address-line1" value={address.line1} onChange={set('line1')} /></Field>
            <Field>Address line 2 (optional)<Input autoComplete="address-line2" value={address.line2} onChange={set('line2')} /></Field>
            <FormRow>
              <Field>City<Input required autoComplete="address-level2" value={address.city} onChange={set('city')} /></Field>
              <Field>State<Input required autoComplete="address-level1" value={address.state} onChange={set('state')} /></Field>
            </FormRow>
            <FormRow>
              <Field>PIN code<Input required autoComplete="postal-code" value={address.postalCode} onChange={set('postalCode')} /></Field>
              <Field>Country<Input required autoComplete="country-name" value={address.country} onChange={set('country')} /></Field>
            </FormRow>
            {settings?.giftNotes && (
              <GiftNote isGift={isGift} onGiftChange={setIsGift} message={giftMessage} onMessageChange={setGiftMessage} />
            )}
          </Section>

          <Section>
            <Legend><StepNumber>3</StepNumber> Payment</Legend>
            <PaymentOptions role="radiogroup">
              {PAYMENT_OPTIONS.map((o) => (
                <RadioCard key={o.value} $checked={payment === o.value}>
                  <input type="radio" name="payment" value={o.value} checked={payment === o.value} onChange={() => setPayment(o.value)} />
                  {o.label}
                </RadioCard>
              ))}
            </PaymentOptions>
          </Section>

          {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
        </Form>

        <OrderSummary
          totals={cart}
          coupon={coupon}
          delivery={settings?.estimate && <DeliveryEstimate plan={settings.estimate} pin={address.postalCode} />}
          extra={<CouponField cartId={cart.id} coupon={coupon} onChange={(c) => { setCoupon(c); setError(undefined); }} disabled={submitting} />}
        >
          <Button type="submit" form="checkout" size="lg" fullWidth disabled={submitting}>
            {submitting ? 'Placing order…' : 'Place order'}
          </Button>
        </OrderSummary>
      </Layout>
    </Container>
  );
}
