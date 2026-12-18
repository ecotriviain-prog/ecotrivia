import { categoryPath, filterableFields, PRODUCT_FILTERS_MAX, PRODUCT_SORTS, PRODUCT_TYPES, ProductSort } from '@ecotrivia/shared-utility';

/** What the shopper has chosen within a collection, as kept in the page URL. */
export interface Choices {
  category?: string;
  min?: number;
  max?: number;
  inStock: boolean;
  /** "key:value" detail filters. */
  filters: string[];
}

const num = (v: string | null) => (v !== null && v !== '' && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : undefined);

export const readChoices = (p: URLSearchParams): Choices => ({
  category: p.get('category') ?? undefined,
  min: num(p.get('min')),
  max: num(p.get('max')),
  inStock: p.get('stock') === '1',
  // Only details the store knows (a hand-edited or old link must not break the page).
  filters: [...new Set(p.getAll('filter'))].filter(known).slice(0, PRODUCT_FILTERS_MAX),
});

export const readSort = (p: URLSearchParams): ProductSort => {
  const s = p.get('sort') as ProductSort | null;
  return s && PRODUCT_SORTS.includes(s) ? s : 'featured';
};

/** Writes choices into the URL params (keeps search, sale and sort; resets the page). */
export function writeChoices(p: URLSearchParams, c: Choices): URLSearchParams {
  const next = new URLSearchParams(p);
  ['category', 'min', 'max', 'stock', 'filter', 'page'].forEach((k) => next.delete(k));
  if (c.category) next.set('category', c.category);
  if (c.min !== undefined) next.set('min', String(c.min));
  if (c.max !== undefined) next.set('max', String(c.max));
  if (c.inStock) next.set('stock', '1');
  c.filters.forEach((f) => next.append('filter', f));
  return next;
}

/**
 * Where the shop shows these params: a category has its own page (/collections/<slug>, the
 * category moved from the query into the path), everything else is /shop.
 */
export function shopLocation(p: URLSearchParams): { pathname: string; search: string } {
  const next = new URLSearchParams(p);
  const category = next.get('category');
  next.delete('category');
  const search = next.toString();
  return { pathname: category ? categoryPath(category) : '/shop', search: search ? `?${search}` : '' };
}

/** Choices beyond the category: drives the dot on FILTER and the chips. */
export const choiceCount = (c: Choices) => c.filters.length + (c.inStock ? 1 : 0) + (c.min !== undefined || c.max !== undefined ? 1 : 0);

const FIELDS = new Map(filterableFields(PRODUCT_TYPES).map((f) => [f.key, f]));

/** "light:Low light" → { group: 'Light', value: 'Low light' }; yes/no shows Yes / No. */
export function describeFilter(f: string) {
  const at = f.indexOf(':');
  const key = f.slice(0, at);
  const raw = f.slice(at + 1);
  const field = FIELDS.get(key);
  return { group: field?.label ?? key, value: field?.kind === 'yesno' ? (raw === 'true' ? 'Yes' : 'No') : raw };
}

/** "light:Low light" names a detail and a value the store knows. */
function known(f: string) {
  const at = f.indexOf(':');
  const field = at > 0 ? FIELDS.get(f.slice(0, at)) : undefined;
  if (!field) return false;
  const value = f.slice(at + 1);
  return field.kind === 'yesno' ? value === 'true' || value === 'false' : (field.options ?? []).includes(value);
}

export const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
