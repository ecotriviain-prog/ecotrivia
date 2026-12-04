import type { ProductVariant } from '@ecotrivia/shared-utility';
import { Choice, Choices, Legend, Root } from './VariantPicker.style';

interface Props {
  label?: string;
  variants: ProductVariant[];
  value: string;
  onChange: (id: string) => void;
}

/** One pill per option (real radio buttons). Sold-out options stay visible, marked as such. */
export function VariantPicker({ label = 'Option', variants, value, onChange }: Props) {
  const selected = variants.find((v) => v.id === value);
  return (
    <Root>
      <Legend>
        {label}: <strong>{selected?.name}</strong>
      </Legend>
      <Choices>
        {variants.map((v) => (
          <Choice key={v.id} $checked={v.id === value} $soldOut={v.stock === 0}>
            <input type="radio" name="variant" value={v.id} checked={v.id === value} onChange={() => onChange(v.id)} />
            {v.name}
            {v.stock === 0 && <small> · sold out</small>}
          </Choice>
        ))}
      </Choices>
    </Root>
  );
}
