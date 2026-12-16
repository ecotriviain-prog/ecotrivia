import type { SupportContact } from '@ecotrivia/shared-utility';
import { DECOR, Icon } from '@/components';
import { Card } from './HelpCard.style';

/** "Need help?" under the account menu: WhatsApp first, else email, else phone. Hidden with no contact set. */
export function HelpCard({ support }: { support?: SupportContact }) {
  const href = support?.whatsapp
    ? `https://wa.me/91${support.whatsapp}`
    : support?.email ? `mailto:${support.email}` : support?.phone ? `tel:+91${support.phone}` : undefined;
  if (!href) return null;
  return (
    <Card aria-labelledby="account-help">
      <img src={DECOR.leaf} alt="" aria-hidden width={56} height={36} />
      <div>
        <h2 id="account-help">Need help?</h2>
        <p>Our support team is here for you{support?.hours ? `, ${support.hours}` : ''}.</p>
        <a href={href} target={href.startsWith('https') ? '_blank' : undefined} rel="noopener noreferrer">
          Contact us <Icon name="arrowRight" size={16} />
        </a>
      </div>
    </Card>
  );
}
