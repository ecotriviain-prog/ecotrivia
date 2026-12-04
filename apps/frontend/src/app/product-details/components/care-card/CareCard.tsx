import type { LabelValue } from '@ecotrivia/shared-utility';
import { Icon, IconName } from '@/components';
import { Card, Item, Title } from './CareCard.style';

/** Icons for the plant fields shown here; anything else gets a leaf. */
const ICON: Record<string, IconName> = { Water: 'drop', Light: 'sun', Care: 'leaf', 'Pet friendly': 'paw' };

/** "How easy is it to care?": the plant's water, light, care level and pet safety, side by side. */
export function CareCard({ facts }: { facts: LabelValue[] }) {
  if (!facts.length) return null;
  return (
    <Card aria-labelledby="care-title">
      <Title id="care-title">How easy is it to care?</Title>
      <dl>
        {facts.map((f) => (
          <Item key={f.label}>
            <Icon name={ICON[f.label] ?? 'leaf'} size={32} />
            <div>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          </Item>
        ))}
      </dl>
    </Card>
  );
}
