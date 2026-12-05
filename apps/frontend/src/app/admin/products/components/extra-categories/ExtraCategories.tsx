import type { AdminCategory } from '@ecotrivia/shared-utility';
import { Field, IconButton, Select } from '@/components';
import { Hint } from '../../../shared/AdminUi.style';
import { Chip, Chips } from './ExtraCategories.style';

const MAX = 10;

interface Props {
  /** Categories in menu order, with their depth for indenting. */
  options: { c: AdminCategory; depth: number }[];
  /** The product's own category: never offered here. */
  mainId: string;
  value: string[];
  onChange: (ids: string[]) => void;
}

/** "Also show in": extra categories a product is listed under, e.g. Gifting. */
export function ExtraCategories({ options, mainId, value, onChange }: Props) {
  const byId = new Map(options.map(({ c }) => [c.id, c]));
  const shown = value.filter((id) => id !== mainId);
  const free = options.filter(({ c }) => c.id !== mainId && !shown.includes(c.id));
  return (
    <Field as="div">
      <span>
        Also show in <Hint>(optional: the product is also listed in these categories, e.g. Gifting)</Hint>
      </span>
      {shown.length > 0 && (
        <Chips>
          {shown.map((id) => {
            const name = byId.get(id)?.name ?? 'Removed category';
            return (
              <Chip key={id}>
                {name}
                <IconButton icon="close" size="sm" aria-label={`Stop showing in ${name}`} onClick={() => onChange(shown.filter((x) => x !== id))} />
              </Chip>
            );
          })}
        </Chips>
      )}
      <Select
        value=""
        aria-label="Add a category to also show in"
        disabled={shown.length >= MAX}
        onChange={(e) => e.target.value && onChange([...shown, e.target.value])}
      >
        <option value="">{shown.length >= MAX ? `Up to ${MAX} categories` : 'Add a category…'}</option>
        {free.map(({ c, depth }) => (
          <option key={c.id} value={c.id}>
            {depth ? `${'   '.repeat(depth)}↳ ` : `${c.icon} `}
            {c.name}
            {c.isActive ? '' : ' (hidden)'}
          </option>
        ))}
      </Select>
    </Field>
  );
}
