import { FormEvent, useEffect, useState } from 'react';
import { placeLine, useDeliveryLocation } from '@/context';
import { BottomSheet } from '../bottom-sheet';
import { Button } from '../button';
import { Icon } from '../icon';
import { Badge, Content, Current, Intro, Later, Note, Or, PinForm } from './LocationSheet.style';

/**
 * Where to deliver: the phone's location (one tap) or a typed PIN code. On a first visit it opens by
 * itself with "Allow location access" wording; afterwards from the "Delivering to" bar.
 */
export function LocationSheet() {
  const { place, status, locate, choosePin, sheetOpen, welcome, closeLocation } = useDeliveryLocation();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const line = placeLine(place);

  useEffect(() => {
    if (!sheetOpen) return;
    setPin(place?.postalCode ?? '');
    setError(undefined);
    // Only when it opens: a found location shouldn't overwrite what's being typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen]);

  const findMe = async () => {
    setError(undefined);
    if (await locate()) closeLocation();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(undefined);
    try {
      await choosePin(pin);
      closeLocation();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet open={sheetOpen} onClose={closeLocation} title={welcome ? 'Allow location access' : 'Delivery location'}>
      <Content>
        {welcome ? (
          <Intro>
            <Badge aria-hidden><Icon name="pin" size={30} /></Badge>
            <p>Turn on location to see delivery dates for your area. You can change it any time.</p>
          </Intro>
        ) : line ? (
          <Current><Icon name="pin" size={18} /> <span>Delivering to <strong>{line}</strong></span></Current>
        ) : null}

        <Button fullWidth size="lg" startIcon="locate" onClick={findMe} disabled={status === 'locating'}>
          {status === 'locating' ? 'Finding your location…' : welcome ? 'Enable location' : 'Use my current location'}
        </Button>
        {status === 'denied' && (
          <Note role="alert">Location is blocked for this site. Allow it in your browser’s site settings, or enter your PIN code below.</Note>
        )}
        {status === 'failed' && <Note role="alert">We couldn’t find your location. Enter your PIN code instead.</Note>}

        <Or><span>or enter a PIN code</span></Or>
        <PinForm onSubmit={submit} noValidate>
          <input
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="6-digit PIN code"
            aria-label="PIN code"
            aria-invalid={!!error}
          />
          <button type="submit" disabled={saving || pin.length !== 6}>{saving ? 'Saving…' : 'Apply'}</button>
        </PinForm>
        {error && <Note role="alert">{error}</Note>}

        {welcome && <Later type="button" onClick={closeLocation}>Not now</Later>}
      </Content>
    </BottomSheet>
  );
}
