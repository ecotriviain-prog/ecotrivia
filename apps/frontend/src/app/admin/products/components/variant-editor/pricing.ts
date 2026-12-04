import { combinations, DEFAULT_VARIANT_NAME, ProductOption, ProductVariant, ProductVariantInput } from '@ecotrivia/shared-utility';

/** Form state for options and variants. Values are tracked by key, so renaming one keeps its rows' prices. */
export interface OptionValueDraft {
  key: string;
  name: string;
  color: string;
}

export interface OptionDraft {
  key: string;
  name: string;
  swatches: boolean;
  values: OptionValueDraft[];
}

/** A variant as the form edits it: numbers stay strings until saved, so boxes can be empty. */
export interface VariantDraft {
  key: string;
  id?: string;
  /** One option-value key per option, in option order. */
  values: string[];
  sku: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  /** Media id of one of the product's photos, '' = no particular photo. */
  imageId: string;
}

export interface PricingDraft {
  options: OptionDraft[];
  variants: VariantDraft[];
  /** Combinations the admin removed (joined value keys), so they aren't added back on the next change. */
  excluded: string[];
}

const uid = () => crypto.randomUUID();
export const comboId = (values: string[]) => values.join('|');

export const newValueDraft = (name = '', color = '#7a9e7e'): OptionValueDraft => ({ key: uid(), name, color });
export const newOptionDraft = (name = '', swatches = false): OptionDraft => ({ key: uid(), name, swatches, values: [newValueDraft()] });
export const newVariantDraft = (values: string[] = []): VariantDraft => ({
  key: uid(), values, sku: '', price: '', compareAtPrice: '', stock: '0', imageId: '',
});
export const emptyPricing = (): PricingDraft => ({ options: [], variants: [newVariantDraft()], excluded: [] });

/** Saved product → form state. */
export function toPricingDraft(options: ProductOption[], variants: ProductVariant[]): PricingDraft {
  const opts: OptionDraft[] = options.map((o) => ({
    key: uid(),
    name: o.name,
    swatches: o.swatches,
    values: o.values.map((v) => newValueDraft(v.name, v.color ?? '#7a9e7e')),
  }));
  const keyOf = (i: number, name: string) => opts[i].values.find((v) => v.name.toLowerCase() === name.toLowerCase())?.key ?? '';
  const drafts = variants.map((v) => ({
    key: v.id,
    id: v.id,
    values: v.options.map((name, i) => keyOf(i, name)),
    sku: v.sku ?? '',
    price: String(v.price),
    compareAtPrice: v.compareAtPrice != null ? String(v.compareAtPrice) : '',
    stock: String(v.stock),
    imageId: v.imageId ?? '',
  }));
  // Combinations that were never made are treated as removed on purpose.
  const have = new Set(drafts.map((d) => comboId(d.values)));
  const excluded = opts.length
    ? combinations(opts.map((o) => ({ name: o.key, swatches: false, values: o.values.map((v) => ({ name: v.key })) })))
        .map(comboId)
        .filter((c) => !have.has(c))
    : [];
  return { options: opts, variants: drafts.length ? drafts : [newVariantDraft()], excluded };
}

/** Form state → what the API takes. */
export function toPricingInput(p: PricingDraft, photoIds: string[]): { options: ProductOption[]; variants: ProductVariantInput[] } {
  const nameOf = (i: number, key: string) => p.options[i]?.values.find((v) => v.key === key)?.name.trim() ?? '';
  return {
    options: p.options.map((o) => ({
      name: o.name.trim(),
      swatches: o.swatches,
      values: o.values.map((v) => ({ name: v.name.trim(), ...(o.swatches && { color: v.color }) })),
    })),
    variants: p.variants.map((v) => ({
      id: v.id,
      options: v.values.map((k, i) => nameOf(i, k)),
      imageId: v.imageId && photoIds.includes(v.imageId) ? v.imageId : null,
      sku: v.sku.trim() || null,
      price: Number(v.price),
      compareAtPrice: v.compareAtPrice.trim() ? Number(v.compareAtPrice) : null,
      stock: Number(v.stock),
    })),
  };
}

/** Display name of a variant row. */
export const variantLabel = (p: PricingDraft, v: VariantDraft) =>
  v.values.map((k, i) => p.options[i]?.values.find((x) => x.key === k)?.name.trim() || '…').join(' / ') || DEFAULT_VARIANT_NAME;

/**
 * Rebuilds the rows after the options changed: one per combination (minus removed ones), keeping
 * each existing row's prices. A row made before an option was added carries over to the first
 * combination that contains its values.
 */
export function syncVariants(options: OptionDraft[], variants: VariantDraft[], excluded: string[]): VariantDraft[] {
  const combos = combinations(options.map((o) => ({ name: o.key, swatches: false, values: o.values.map((v) => ({ name: v.key })) })));
  const skip = new Set(excluded);
  const used = new Set<string>();
  const out: VariantDraft[] = [];
  for (const combo of combos) {
    const id = comboId(combo);
    if (skip.has(id)) continue;
    let row = variants.find((v) => !used.has(v.key) && comboId(v.values) === id);
    row ??= variants.find((v) => !used.has(v.key) && v.values.length !== combo.length && v.values.every((k) => combo.includes(k)));
    if (row) {
      used.add(row.key);
      out.push({ ...row, values: combo });
    } else out.push(newVariantDraft(combo));
  }
  return out;
}

/** Problems with one row, by field; empty when it can be saved. */
export function variantProblems(v: VariantDraft): Partial<Record<'price' | 'compareAtPrice' | 'stock' | 'sku', string>> {
  const out: Partial<Record<'price' | 'compareAtPrice' | 'stock' | 'sku', string>> = {};
  const price = Number(v.price);
  if (!v.price.trim() || !(price >= 1)) out.price = 'At least ₹1';
  else if (!/^\d+(\.\d{1,2})?$/.test(v.price.trim())) out.price = 'Up to 2 decimals';
  if (v.compareAtPrice.trim()) {
    const was = Number(v.compareAtPrice);
    if (!(was > price)) out.compareAtPrice = 'Must be higher than the price';
  }
  if (!/^\d+$/.test(v.stock.trim())) out.stock = 'Whole number';
  if (v.sku.trim() && !/^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/.test(v.sku.trim())) out.sku = 'Letters, numbers . - _';
  return out;
}
