import { formatPrice } from '@ecotrivia/shared-utility';
import { Icon } from '@/components';
import { Choices, describeFilter } from '../../choices';
import { Chip, Row } from './ActiveFilters.style';

interface Props {
  choices: Choices;
  onChange: (c: Choices) => void;
}

/** "× Clear all | × Light: Low light | × ₹100 – ₹500 | × In stock" under the filter bar. */
export function ActiveFilters({ choices, onChange }: Props) {
  const chips: { key: string; label: string; clear: () => void }[] = [];
  if (choices.min !== undefined || choices.max !== undefined) {
    const label = choices.max === undefined ? `From ${formatPrice(choices.min ?? 0)}` : `${formatPrice(choices.min ?? 0)} – ${formatPrice(choices.max)}`;
    chips.push({ key: 'price', label: `Price: ${label}`, clear: () => onChange({ ...choices, min: undefined, max: undefined }) });
  }
  if (choices.inStock) chips.push({ key: 'stock', label: 'In stock', clear: () => onChange({ ...choices, inStock: false }) });
  for (const f of choices.filters) {
    const { group, value } = describeFilter(f);
    chips.push({ key: f, label: `${group}: ${value}`, clear: () => onChange({ ...choices, filters: choices.filters.filter((x) => x !== f) }) });
  }
  if (!chips.length) return null;

  return (
    <Row aria-label="Filters in use">
      <li>
        <Chip type="button" $strong onClick={() => onChange({ category: choices.category, inStock: false, filters: [] })}>
          <Icon name="close" size={14} /> Clear all
        </Chip>
      </li>
      {chips.map((c, i) => (
        <li key={c.key} data-sep={i === 0 ? '' : undefined}>
          <Chip type="button" onClick={c.clear} aria-label={`Remove filter ${c.label}`}>
            <Icon name="close" size={14} /> {c.label}
          </Chip>
        </li>
      ))}
    </Row>
  );
}
