import type { LabelValue } from '@ecotrivia/shared-utility';
import { Icon, IconName } from '@/components';
import { Strip } from './SeedFacts.style';

/** An icon for each seed quick fact (germination, sprouting, maturity). */
const ICON: Record<string, IconName> = { germination: 'seed', sproutDays: 'sprout', maturityDays: 'flower' };

/** Seed quick facts as one soft strip under the title: icon, label, value. */
export function SeedFacts({ facts }: { facts: LabelValue[] }) {
  if (!facts.length) return null;
  return (
    <Strip aria-label="Quick facts">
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
