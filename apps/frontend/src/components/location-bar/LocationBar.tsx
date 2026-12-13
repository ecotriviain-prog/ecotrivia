import { estimateDelivery, formatDeliveryDay } from '@ecotrivia/shared-utility';
import { useEffect } from 'react';
import { placeLine, useDeliveryLocation } from '@/context';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { Icon } from '../icon';
import { Bar, Head, Place, Text } from './LocationBar.style';

/** How long a first-time visitor sees the page before being asked for their location. */
const ASK_AFTER_MS = 1200;

/**
 * Phones: the top of the screen says where things will be delivered (and by when, once the store
 * shows delivery estimates). Tapping it changes the place. First visit: asks to turn on location.
 */
export function LocationBar() {
  const { place, status, openLocation, shouldAsk } = useDeliveryLocation();
  const phone = useMediaQuery('(max-width: 600px)');
  const settings = useStoreSettings();

  useEffect(() => {
    if (!phone || !shouldAsk()) return;
    const t = setTimeout(() => openLocation(true), ASK_AFTER_MS);
    return () => clearTimeout(t);
  }, [phone, shouldAsk, openLocation]);

  const line = placeLine(place);
  const where = [place?.area, place?.city].filter(Boolean).join(', ');
  const estimate = settings?.estimate && place?.postalCode ? estimateDelivery(settings.estimate, place.postalCode) : undefined;

  return (
    <Bar type="button" onClick={() => openLocation()} aria-haspopup="dialog" aria-label={line ? `Delivering to ${line}. Change` : 'Set your delivery location'}>
      <Icon name="pin" size={22} />
      <Text>
        <Head>{estimate ? <>Delivery by <strong>{formatDeliveryDay(estimate.to)}</strong></> : 'Delivering to'}</Head>
        <Place $empty={!line}>
          {/* The area gives way on narrow screens; the PIN always shows. */}
          <span>{status === 'locating' ? 'Finding your location…' : where || line || 'Set your delivery location'}</span>
          {status !== 'locating' && where && place?.postalCode && <b>{place.postalCode}</b>}
          <Icon name="chevronDown" size={16} />
        </Place>
      </Text>
    </Bar>
  );
}
