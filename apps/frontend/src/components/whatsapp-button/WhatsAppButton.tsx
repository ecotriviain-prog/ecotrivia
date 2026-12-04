import { useLocation } from 'react-router-dom';
import { PATHS } from '@/router/paths';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { Icon } from '../icon';
import { Fab } from './WhatsAppButton.style';

/**
 * Floating "Chat on WhatsApp" button on every store page, using the number from Store settings
 * (Support contact). Hidden while no WhatsApp number is set, and on checkout where it would cover
 * the pay button. From a product page, the chat starts with a link to that product.
 */
export function WhatsAppButton() {
  const settings = useStoreSettings();
  const { pathname } = useLocation();
  const number = settings?.support?.whatsapp;
  if (!number || pathname.startsWith(PATHS.checkout)) return null;

  const onProduct = pathname.startsWith('/products/');
  const href = () => {
    const text = onProduct ? `Hi! I have a question about this product: ${window.location.origin}${pathname}` : 'Hi! I have a question.';
    return `https://wa.me/91${number}?text=${encodeURIComponent(text)}`;
  };

  return (
    <Fab
      href={`https://wa.me/91${number}`}
      // Built on click so the message carries the page the shopper is on right now.
      onClick={(e) => { e.currentTarget.href = href(); }}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
    >
      <Icon name="whatsapp" size={28} strokeWidth={1.6} />
      <span>Chat with us</span>
    </Fab>
  );
}
