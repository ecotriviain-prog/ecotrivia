import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components';
import { Card } from './InfoCard.style';

/** A soft card with an icon and a title: the delivery address, contact details, a gift message. */
export function InfoCard({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <Card>
      <Icon name={icon} size={22} />
      <div>
        <h3>{title}</h3>
        {children}
      </div>
    </Card>
  );
}
