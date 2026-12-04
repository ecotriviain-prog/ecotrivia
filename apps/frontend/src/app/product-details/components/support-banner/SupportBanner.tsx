import { formatPhone, SupportContact } from '@ecotrivia/shared-utility';
import { Icon } from '@/components';
import { Actions, Box, Hours } from './SupportBanner.style';

interface Props {
  support: SupportContact;
  /** Heading, e.g. "Stuck with plant care?". */
  title: string;
}

/** Green call-out with the team's WhatsApp, phone and email (each only when set in Store settings). */
export function SupportBanner({ support, title }: Props) {
  const { whatsapp, phone, email, hours } = support;
  if (!whatsapp && !phone && !email) return null;
  return (
    <Box aria-labelledby="support-title">
      <h2 id="support-title">{title}</h2>
      <p>We’re here to help. Ask us anything before or after you order.</p>
      <Actions>
        {whatsapp && (
          <a href={`https://wa.me/91${whatsapp}`} target="_blank" rel="noopener noreferrer" data-main>
            <Icon name="chat" size={20} /> Chat on WhatsApp
          </a>
        )}
        {phone && <a href={`tel:+91${phone}`}><Icon name="phone" size={20} /> Call {formatPhone(phone)}</a>}
        {email && <a href={`mailto:${email}`}><Icon name="mail" size={20} /> {email}</a>}
      </Actions>
      {hours && <Hours>{hours}</Hours>}
    </Box>
  );
}
