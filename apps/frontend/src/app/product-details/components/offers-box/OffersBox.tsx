import { formatPrice, StoreOffer } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { Icon } from '@/components';
import { Box, CopyButton, Row, Title } from './OffersBox.style';

interface Props {
  offers: StoreOffer[];
  /** Free delivery from this much (absent = no free-delivery offer). */
  freeOver?: number;
}

/** "31 Dec" from YYYY-MM-DD. */
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** "Offers for you": codes the admin chose to show (copy with one tap), then free delivery. */
export function OffersBox({ offers, freeOver }: Props) {
  const [copied, setCopied] = useState<string>();
  if (!offers.length && freeOver === undefined) return null;

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      window.setTimeout(() => setCopied((c) => (c === code ? undefined : c)), 2000);
    } catch {
      // Clipboard blocked: the code is on screen to type.
    }
  };

  return (
    <section aria-labelledby="offers-title">
      <Title id="offers-title">Offers for you</Title>
      <Box>
        {offers.map((o) => (
          <Row key={o.code}>
            <p>
              <strong>{o.label}</strong>
              {o.minOrder ? ` on orders of ${formatPrice(o.minOrder)} or more` : ' on your order'}
              {o.expiresOn && <small>Valid till {day(o.expiresOn)}</small>}
            </p>
            <CopyButton type="button" onClick={() => copy(o.code)} aria-label={`Copy code ${o.code}`}>
              {o.code} <Icon name={copied === o.code ? 'check' : 'copy'} size={16} />
            </CopyButton>
            <span className="sr" aria-live="polite">{copied === o.code ? `${o.code} copied` : ''}</span>
          </Row>
        ))}
        {freeOver !== undefined && (
          <Row>
            <p>Free delivery on orders of {formatPrice(freeOver)} or more</p>
            <small>Applied at checkout</small>
          </Row>
        )}
      </Box>
    </section>
  );
}
