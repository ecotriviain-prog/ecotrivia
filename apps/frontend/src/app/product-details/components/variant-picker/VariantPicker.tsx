import { formatPrice, pickVariant, ProductOption, ProductVariant } from '@ecotrivia/shared-utility';
import type { ReactNode } from 'react';
import { Choice, Choices, Head, Legend, Root, Swatch, Swatches } from './VariantPicker.style';

/** "5 KG" → 5 kg, "500 ml" → 0.5 litre; anything else (or under half a kilo/litre) → undefined. */
const UNIT = /^(\d+(?:\.\d+)?)\s*(kg|kgs|g|gm|gms|grams?|l|ltr|litres?|liters?|ml)$/i;
function bulkAmount(name: string): { amount: number; unit: 'kg' | 'litre' } | undefined {
  const m = UNIT.exec(name.trim());
  if (!m) return undefined;
  const n = Number(m[1]);
  const u = m[2].toLowerCase();
  const small = u.startsWith('g') || u === 'ml';
  const amount = small ? n / 1000 : n;
  if (!(amount >= 0.5)) return undefined;
  return { amount, unit: u.startsWith('g') || u.startsWith('k') ? 'kg' : 'litre' };
}

interface Props {
  options: ProductOption[];
  variants: ProductVariant[];
  /** The chosen variant's id. */
  value: string;
  onChange: (id: string) => void;
  /** Shown at the right of an option's heading, by option index (e.g. the size guide link). */
  aside?: Partial<Record<number, ReactNode>>;
}

/**
 * One group per option (Size, Planter, Colour) as real radio buttons: tiles, or colour circles for
 * swatch options. A tile shows its price when the price changes with that option.
 * Choosing a value keeps the other choices where that combination exists.
 * A value is struck through when it can't be bought: its combination is sold out, or (when that
 * combination isn't made) every option with it is. Choosing a value not made with the other choices
 * moves them to a combination that exists.
 */
export function VariantPicker({ options, variants, value, onChange, aside }: Props) {
  const selected = variants.find((v) => v.id === value) ?? variants[0];
  const current = selected?.options ?? [];

  return (
    <>
      {options.map((o, i) => {
        const values = o.values.map((ov) => {
          const target = pickVariant(variants, current, i, ov.name);
          const exact = variants.find((v) => v.options.every((x, j) => (j === i ? x === ov.name : x === current[j])));
          // Sold out: this exact combination has none left, or (when it isn't made) nothing with this value does.
          const soldOut = exact ? exact.stock === 0 : !variants.some((v) => v.options[i] === ov.name && v.stock > 0);
          const note = soldOut ? 'sold out' : !exact ? 'changes your other choices' : '';
          return { ov, target, exact, soldOut, note, price: (exact ?? target)?.price };
        });
        const showPrices = new Set(values.map((v) => v.price)).size > 1;
        // Price per kg / litre, only when every value of this option is a weight (or every one a volume).
        const amounts = o.values.map((ov) => bulkAmount(ov.name));
        const perUnit = showPrices && amounts.every((a) => a && a.unit === amounts[0]?.unit);

        return (
          <Root key={o.name} role="radiogroup" aria-labelledby={`option-${i}-label`}>
            <Head>
              <Legend id={`option-${i}-label`}>
                {o.swatches ? <>{o.name} – <strong>{current[i]}</strong></> : <>Select {o.name.toLowerCase()}</>}
              </Legend>
              {aside?.[i]}
            </Head>
            {o.swatches ? (
              <Swatches>
                {values.map(({ ov, target, soldOut, note }) => {
                  const checked = current[i] === ov.name;
                  return (
                    <Swatch key={ov.name} $color={ov.color ?? '#cccccc'} $checked={checked} $unavailable={soldOut} title={`${ov.name}${note ? ` (${note})` : ''}`}>
                      <input
                        type="radio"
                        name={`option-${i}`}
                        value={ov.name}
                        checked={checked}
                        disabled={!target}
                        onChange={() => target && onChange(target.id)}
                        aria-label={`${ov.name}${note ? `, ${note}` : ''}`}
                      />
                    </Swatch>
                  );
                })}
              </Swatches>
            ) : (
              <Choices>
                {values.map(({ ov, target, soldOut, note, price }, vi) => {
                  const checked = current[i] === ov.name;
                  return (
                    <Choice key={ov.name} $checked={checked} $soldOut={soldOut} title={note || undefined}>
                      <input
                        type="radio"
                        name={`option-${i}`}
                        value={ov.name}
                        checked={checked}
                        disabled={!target}
                        onChange={() => target && onChange(target.id)}
                      />
                      <span>{ov.name}</span>
                      {showPrices && price !== undefined && <small>{formatPrice(price)}</small>}
                      {perUnit && price !== undefined && amounts[vi] && (
                        <small data-unit>({formatPrice(Math.round(price / amounts[vi]!.amount))}/{amounts[vi]!.unit})</small>
                      )}
                      {note === 'sold out' && <em>Sold out</em>}
                    </Choice>
                  );
                })}
              </Choices>
            )}
          </Root>
        );
      })}
    </>
  );
}
