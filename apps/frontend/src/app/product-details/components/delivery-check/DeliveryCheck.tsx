import { DeliveryPlan, estimateDelivery, formatDeliveryWindow, PIN_PATTERN } from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { Icon } from '@/components';
import { Form, Result, Title } from './DeliveryCheck.style';

const PIN_KEY = 'ecotrivia:pin';

const savedPin = () => {
  try {
    return localStorage.getItem(PIN_KEY) ?? '';
  } catch {
    return '';
  }
};

/** "Delivery estimate": type a PIN code, see the delivery window (from the admin's delivery plan). */
export function DeliveryCheck({ plan }: { plan: DeliveryPlan }) {
  const [pin, setPin] = useState(savedPin);
  const [checked, setChecked] = useState(() => (PIN_PATTERN.test(savedPin()) ? savedPin() : ''));
  const [error, setError] = useState<string>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!PIN_PATTERN.test(pin)) {
      setError('Enter a 6-digit PIN code');
      setChecked('');
      return;
    }
    setError(undefined);
    setChecked(pin);
    try {
      localStorage.setItem(PIN_KEY, pin);
    } catch {
      // Private mode: fine, just not remembered.
    }
  };

  const estimate = checked ? estimateDelivery(plan, checked) : undefined;

  return (
    <section aria-labelledby="delivery-title">
      <Title id="delivery-title">Delivery estimate</Title>
      <Form onSubmit={submit} noValidate>
        <input
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="Enter PIN code"
          aria-label="PIN code"
          aria-invalid={!!error}
          aria-describedby="delivery-result"
        />
        <button type="submit">Check</button>
      </Form>
      <Result id="delivery-result" aria-live="polite" $error={!!error}>
        {error ? (
          <><Icon name="alert" size={18} /> {error}</>
        ) : estimate ? (
          <><Icon name="truck" size={18} /> <span>Order now to get it <strong>{formatDeliveryWindow(estimate)}</strong> at {checked}</span></>
        ) : null}
      </Result>
    </section>
  );
}
