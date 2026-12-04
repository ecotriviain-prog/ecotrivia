/**
 * Product options: up to PRODUCT_OPTION_LIMITS.maxOptions axes (e.g. Size × Planter × Colour).
 * Each variant picks one value of every option, in option order; a product with no options
 * has one variant with no values (named DEFAULT_VARIANT_NAME).
 * Shared by the API (authoritative), the admin form and the store's option picker.
 */

export interface ProductOptionValue {
  name: string;
  /** "#rrggbb", only on swatch options. */
  color?: string;
}

export interface ProductOption {
  /** e.g. "Size", "Planter", "Colour". */
  name: string;
  /** Show values as colour circles instead of buttons. */
  swatches: boolean;
  values: ProductOptionValue[];
}

export const PRODUCT_OPTION_LIMITS = {
  maxOptions: 3,
  maxValues: 12,
  nameMax: 30,
  valueMax: 24,
} as const;

export const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** "Small / Ceramic / White"; the label carts and orders show. */
export const variantNameOf = (values: string[], fallback = 'Default') => (values.length ? values.join(' / ') : fallback);

/** The case-insensitive key two variants clash on. */
export const comboKey = (values: string[]) => values.map((v) => v.trim().toLowerCase()).join('\u0000');

/** Every combination of the options' values, in option order (first option changes slowest). */
export function combinations(options: ProductOption[]): string[][] {
  return options.reduce<string[][]>(
    (acc, o) => acc.flatMap((combo) => o.values.map((v) => [...combo, v.name])),
    [[]],
  );
}

/**
 * Problems with a set of options and the variants' choices, in reading order ([] = fine).
 * Variants are given as their chosen values.
 */
export function optionProblems(options: ProductOption[], variants: string[][]): string[] {
  const L = PRODUCT_OPTION_LIMITS;
  const out: string[] = [];
  if (options.length > L.maxOptions) out.push(`At most ${L.maxOptions} options`);
  const names = options.map((o) => o.name.trim().toLowerCase());
  if (names.some((n) => !n)) out.push('Give every option a name, e.g. Size');
  else if (new Set(names).size !== names.length) out.push('Two options have the same name');
  for (const o of options) {
    const label = o.name.trim() || 'An option';
    if (o.name.trim().length > L.nameMax) out.push(`${label}: name at most ${L.nameMax} characters`);
    if (!o.values.length) out.push(`${label}: add at least one value`);
    if (o.values.length > L.maxValues) out.push(`${label}: at most ${L.maxValues} values`);
    const vals = o.values.map((v) => v.name.trim().toLowerCase());
    if (vals.some((v) => !v)) out.push(`${label}: a value is empty`);
    else if (new Set(vals).size !== vals.length) out.push(`${label}: two values are the same`);
    if (o.values.some((v) => v.name.trim().length > L.valueMax)) out.push(`${label}: values at most ${L.valueMax} characters`);
    if (o.swatches && o.values.some((v) => !v.color || !HEX_COLOR.test(v.color))) out.push(`${label}: pick a colour for every value`);
    if (o.values.some((v) => v.name.includes('/'))) out.push(`${label}: values can't contain "/"`);
  }
  if (out.length) return out;

  for (const vals of variants) {
    if (vals.length !== options.length) {
      out.push('Every variant needs one value for each option');
      return out;
    }
    const bad = vals.findIndex((v, i) => !options[i].values.some((ov) => ov.name.trim().toLowerCase() === v.trim().toLowerCase()));
    if (bad >= 0) {
      out.push(`“${vals[bad]}” is not a value of ${options[bad].name}`);
      return out;
    }
  }
  const keys = variants.map(comboKey);
  if (new Set(keys).size !== keys.length) out.push('Two variants have the same choices');
  return out;
}

/**
 * The variant the shopper means after choosing `value` for option `index`, keeping as many of the
 * other choices as possible and preferring one in stock.
 */
export function pickVariant<V extends { options: string[]; stock: number }>(
  variants: V[],
  current: string[],
  index: number,
  value: string,
): V | undefined {
  const withValue = variants.filter((v) => v.options[index] === value);
  const score = (v: V) => v.options.reduce((n, o, i) => n + (i !== index && o === current[i] ? 2 : 0), 0) + (v.stock > 0 ? 1 : 0);
  return withValue.sort((a, b) => score(b) - score(a))[0];
}
