import { pickVariant, ProductOption, ProductVariant } from '@ecotrivia/shared-utility';
import { Choice, Choices, Legend, Root, Swatch } from './VariantPicker.style';

interface Props {
  options: ProductOption[];
  variants: ProductVariant[];
  /** The chosen variant's id. */
  value: string;
  onChange: (id: string) => void;
}

/**
 * One group per option (Size, Planter, Colour) as real radio buttons: pills, or colour circles for
 * swatch options. Choosing a value keeps the other choices where that combination exists.
 * Values whose combination with the other choices is sold out or not made stay visible, marked.
 */
export function VariantPicker({ options, variants, value, onChange }: Props) {
  const selected = variants.find((v) => v.id === value) ?? variants[0];
  const current = selected?.options ?? [];

  return (
    <>
      {options.map((o, i) => (
        <Root key={o.name}>
          <Legend>
            {o.name}: <strong>{current[i]}</strong>
          </Legend>
          <Choices>
            {o.values.map((ov) => {
              const target = pickVariant(variants, current, i, ov.name);
              const exact = variants.find((v) => v.options.every((x, j) => (j === i ? x === ov.name : x === current[j])));
              const unavailable = !exact || exact.stock === 0;
              const note = !exact ? 'not available with your other choices' : exact.stock === 0 ? 'sold out' : '';
              const checked = current[i] === ov.name;
              const input = (
                <input
                  type="radio"
                  name={`option-${i}`}
                  value={ov.name}
                  checked={checked}
                  disabled={!target}
                  onChange={() => target && onChange(target.id)}
                  aria-label={o.swatches ? `${ov.name}${note ? `, ${note}` : ''}` : undefined}
                />
              );
              return o.swatches ? (
                <Swatch key={ov.name} $color={ov.color ?? '#cccccc'} $checked={checked} $unavailable={unavailable} title={`${ov.name}${note ? ` (${note})` : ''}`}>
                  {input}
                </Swatch>
              ) : (
                <Choice key={ov.name} $checked={checked} $soldOut={unavailable} title={note || undefined}>
                  {input}
                  {ov.name}
                  {note === 'sold out' && <small> · sold out</small>}
                </Choice>
              );
            })}
          </Choices>
        </Root>
      ))}
    </>
  );
}
