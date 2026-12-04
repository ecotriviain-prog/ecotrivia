import type { LabelValue } from '@ecotrivia/shared-utility';
import { Icon, IconName } from '@/components';
import { Strip } from './FactsStrip.style';

/** An icon for each quick fact, by field key; anything else gets a leaf. */
const ICON: Record<string, IconName> = {
  germination: 'seed', sproutDays: 'sprout', maturityDays: 'flower',
  material: 'shapes', diameter: 'ruler', height: 'ruler', length: 'ruler', dimensions: 'ruler', drainageHole: 'drop',
  kind: 'package', organic: 'leaf', suitableFor: 'sprout', warranty: 'shield', placement: 'home', occasion: 'gift',
};

/** Quick facts as one soft strip under the name: icon, label, value (not used for plants, which have the care card). */
export function FactsStrip({ facts }: { facts: LabelValue[] }) {
  if (!facts.length) return null;
  return (
    <Strip aria-label="Quick facts" $count={facts.length}>
      {facts.map((f) => (
        <div key={f.label}>
          <Icon name={(f.key && ICON[f.key]) || 'leaf'} size={26} />
          <span>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </span>
        </div>
      ))}
    </Strip>
  );
}
