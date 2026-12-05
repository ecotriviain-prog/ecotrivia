/**
 * Product types: each category (or its nearest parent) has one, and it decides which
 * details the admin fills in and how the product page shows them.
 * Fixed in code on purpose; add a field here and both the admin form and the store pick it up.
 */

export type ProductType = 'PLANT' | 'SEED' | 'POT' | 'CARE' | 'TOOL' | 'DECOR' | 'BUNDLE';

export const PRODUCT_TYPES: ProductType[] = ['PLANT', 'SEED', 'POT', 'CARE', 'TOOL', 'DECOR', 'BUNDLE'];

/** A {min, max} range, e.g. 3–4 days. max may equal min. */
export interface AttributeRange {
  min: number;
  max: number;
}

export type AttributeValue = string | number | boolean | string[] | AttributeRange;

/** Type-specific details, keyed by field key. Empty fields are left out. */
export type ProductAttributes = Record<string, AttributeValue>;

export type AttributeKind =
  /** One line of text. */
  | 'text'
  /** A number, shown with `unit`. */
  | 'number'
  /** min–max numbers, shown with `unit`. */
  | 'range'
  /** One of `options`. */
  | 'select'
  /** Yes / No. */
  | 'yesno'
  /** Bullet points (the admin types one per line). */
  | 'list';

export interface AttributeField {
  key: string;
  label: string;
  kind: AttributeKind;
  /** Shown after numbers: "%", "days", "cm". */
  unit?: string;
  options?: string[];
  /** Grey example in the empty box. */
  placeholder?: string;
  /** Short help under the box. */
  hint?: string;
  min?: number;
  max?: number;
  /** Where the store shows it: strip of quick facts under the name, the specifications table,
   *  (lists only) its own section, or (text only) a note line under the name. */
  show: 'strip' | 'spec' | 'section' | 'note';
}

export interface ProductTypeSpec {
  label: string;
  /** Used in the admin form heading, e.g. "Plant details". */
  detailsTitle: string;
  description: string;
  fields: AttributeField[];
}

const PLACEMENT = ['Indoor', 'Outdoor', 'Indoor & outdoor'];
const HOW_TO_USE: AttributeField = { key: 'howToUse', label: 'How to use', kind: 'list', show: 'section', placeholder: 'Mix 2 spoons into the top soil' };
const HOW_TO_CARE: AttributeField = { key: 'howToCare', label: 'Care and storage', kind: 'list', show: 'section', placeholder: 'Wipe dry after use' };

export const PRODUCT_TYPE_SPECS: Record<ProductType, ProductTypeSpec> = {
  PLANT: {
    label: 'Plant',
    detailsTitle: 'Plant details',
    description: 'Live plants: care needs, size and placement.',
    fields: [
      { key: 'light', label: 'Light', kind: 'select', show: 'strip', options: ['Low light', 'Medium indirect light', 'Bright indirect light', 'Direct sun', 'Full sun'] },
      { key: 'water', label: 'Water', kind: 'select', show: 'strip', options: ['Twice a week', 'Once a week', 'Every 10 days', 'Every 2 weeks', 'Once a month'] },
      { key: 'careLevel', label: 'Care', kind: 'select', show: 'strip', options: ['Easy', 'Moderate', 'Needs attention'] },
      { key: 'petFriendly', label: 'Pet friendly', kind: 'yesno', show: 'strip' },
      { key: 'botanicalName', label: 'Botanical name', kind: 'text', show: 'spec', placeholder: 'Epipremnum aureum' },
      { key: 'height', label: 'Plant height (with pot)', kind: 'range', unit: 'cm', show: 'spec', min: 1, max: 1000 },
      { key: 'placement', label: 'Best for', kind: 'select', show: 'spec', options: PLACEMENT },
      { key: 'comesIn', label: 'Comes in', kind: 'text', show: 'spec', placeholder: '4-inch nursery pot', hint: 'The pot or bag it is delivered in' },
      { key: 'careGuide', label: 'Care guide', kind: 'list', show: 'section', placeholder: 'Water when the top 2 cm of soil is dry' },
    ],
  },
  SEED: {
    label: 'Seeds',
    detailsTitle: 'Seed details',
    description: 'Seeds and bulbs: germination, timings and growing steps.',
    fields: [
      { key: 'germination', label: 'Germination', kind: 'number', unit: '%', show: 'strip', min: 1, max: 100 },
      { key: 'sproutDays', label: 'Sprouts in', kind: 'range', unit: 'days', show: 'strip', min: 1, max: 365 },
      { key: 'maturityDays', label: 'Ready in', kind: 'range', unit: 'days', show: 'strip', min: 1, max: 1000, hint: 'Days to flowers or harvest' },
      { key: 'seedsPerPacket', label: 'Seeds per packet', kind: 'number', show: 'spec', min: 1, max: 100000 },
      { key: 'sowingSeason', label: 'Sowing season', kind: 'text', show: 'spec', placeholder: 'September to February' },
      { key: 'sunlight', label: 'Sunlight', kind: 'select', show: 'spec', options: ['Full sun', 'Partial sun', 'Shade'] },
      { key: 'spacing', label: 'Plant spacing', kind: 'number', unit: 'cm', show: 'spec', min: 1, max: 1000 },
      { key: 'sowing', label: 'Sowing', kind: 'list', show: 'section', placeholder: 'Sow 0.5 cm deep in seed-starting mix' },
      { key: 'germinationSteps', label: 'Germination', kind: 'list', show: 'section', placeholder: 'Keep the soil moist, not wet' },
      { key: 'transplanting', label: 'Transplanting', kind: 'list', show: 'section' },
      { key: 'growing', label: 'Growing', kind: 'list', show: 'section' },
      { key: 'aftercare', label: 'Aftercare', kind: 'list', show: 'section', placeholder: 'Remove faded flowers to get more blooms' },
      { key: 'harvesting', label: 'Harvesting', kind: 'list', show: 'section' },
    ],
  },
  POT: {
    label: 'Pot / Planter',
    detailsTitle: 'Pot details',
    description: 'Pots, planters and trays: material and size.',
    fields: [
      { key: 'material', label: 'Material', kind: 'select', show: 'strip', options: ['Plastic', 'Ceramic', 'Terracotta', 'Metal', 'Wood', 'Fibre', 'Concrete', '3D printed', 'Jute / fabric', 'Other'] },
      { key: 'diameter', label: 'Diameter', kind: 'number', unit: 'cm', show: 'strip', min: 1, max: 500, hint: 'Across the top, outside edge' },
      { key: 'height', label: 'Height', kind: 'number', unit: 'cm', show: 'strip', min: 1, max: 500 },
      { key: 'drainageHole', label: 'Drainage hole', kind: 'yesno', show: 'strip' },
      { key: 'selfWatering', label: 'Self-watering', kind: 'yesno', show: 'spec' },
      { key: 'capacity', label: 'Soil capacity', kind: 'number', unit: 'litres', show: 'spec', min: 0.1, max: 1000 },
      { key: 'placement', label: 'Best for', kind: 'select', show: 'spec', options: PLACEMENT },
      { key: 'weight', label: 'Weight', kind: 'number', unit: 'kg', show: 'spec', min: 0.01, max: 1000 },
      { key: 'fitsPlant', label: 'Fits plants in', kind: 'text', show: 'spec', placeholder: 'up to 4-inch nursery pots' },
      HOW_TO_CARE,
    ],
  },
  CARE: {
    label: 'Soil & care',
    detailsTitle: 'Soil & care details',
    description: 'Potting mixes, fertilisers, pest control.',
    fields: [
      { key: 'kind', label: 'Type', kind: 'select', show: 'strip', options: ['Potting mix', 'Compost / manure', 'Fertiliser', 'Growth booster', 'Pest control', 'Other'] },
      { key: 'organic', label: 'Organic', kind: 'yesno', show: 'strip' },
      { key: 'suitableFor', label: 'Good for', kind: 'text', show: 'strip', placeholder: 'All indoor plants' },
      { key: 'npk', label: 'NPK', kind: 'text', show: 'spec', placeholder: '4-3-3' },
      { key: 'ingredients', label: 'Made with', kind: 'text', show: 'spec', placeholder: 'Cocopeat, vermicompost, perlite' },
      { key: 'shelfLife', label: 'Shelf life', kind: 'number', unit: 'months', show: 'spec', min: 1, max: 120 },
      HOW_TO_USE,
      { key: 'precautions', label: 'Precautions', kind: 'list', show: 'section', placeholder: 'Keep away from children and pets' },
    ],
  },
  TOOL: {
    label: 'Tool',
    detailsTitle: 'Tool details',
    description: 'Garden and watering tools.',
    fields: [
      { key: 'material', label: 'Material', kind: 'text', show: 'strip', placeholder: 'Carbon-steel blade, rubber grip' },
      { key: 'length', label: 'Length', kind: 'number', unit: 'cm', show: 'strip', min: 1, max: 1000 },
      { key: 'warranty', label: 'Warranty', kind: 'number', unit: 'months', show: 'strip', min: 1, max: 120 },
      { key: 'capacity', label: 'Capacity', kind: 'number', unit: 'litres', show: 'spec', min: 0.1, max: 1000, hint: 'For watering cans and sprayers' },
      { key: 'weight', label: 'Weight', kind: 'number', unit: 'g', show: 'spec', min: 1, max: 100000 },
      HOW_TO_USE,
      HOW_TO_CARE,
    ],
  },
  DECOR: {
    label: 'Decor',
    detailsTitle: 'Decor details',
    description: 'Garden decor, stands, lights, pebbles, gazebos, grills.',
    fields: [
      { key: 'material', label: 'Material', kind: 'text', show: 'strip', placeholder: 'Powder-coated iron' },
      { key: 'dimensions', label: 'Size', kind: 'text', show: 'strip', placeholder: '60 × 30 × 90 cm (L × W × H)' },
      { key: 'placement', label: 'Best for', kind: 'select', show: 'strip', options: PLACEMENT },
      { key: 'power', label: 'Power', kind: 'select', show: 'spec', options: ['Solar', 'Battery', 'Plug-in', 'Charcoal / gas'] },
      { key: 'weatherproof', label: 'Weatherproof', kind: 'yesno', show: 'spec' },
      { key: 'assembly', label: 'Assembly needed', kind: 'yesno', show: 'spec' },
      { key: 'weight', label: 'Weight', kind: 'number', unit: 'kg', show: 'spec', min: 0.01, max: 1000 },
      { key: 'inTheBox', label: 'In the box', kind: 'list', show: 'section' },
      HOW_TO_CARE,
    ],
  },
  BUNDLE: {
    label: 'Bundle',
    detailsTitle: 'Bundle details',
    description: 'Sets of several products sold together.',
    fields: [
      // What's included is picked from real products (bundle items), not typed here.
      { key: 'occasion', label: 'Great for', kind: 'text', show: 'strip', placeholder: 'Housewarming gifts' },
      { key: 'careGuide', label: 'Care guide', kind: 'list', show: 'section' },
    ],
  },
};

/** Details every product can have, whatever its type (shown in the specifications table). */
export const COMMON_FIELDS: AttributeField[] = [
  { key: 'photoNote', label: 'Note under the name', kind: 'text', show: 'note', placeholder: 'Plants are only for representation purpose.' },
  { key: 'reasons', label: 'Why you will love it', kind: 'list', show: 'section', placeholder: 'Grows happily in low light' },
  { key: 'netQuantity', label: 'Net quantity', kind: 'text', show: 'spec', placeholder: '1 plant with pot / 5 kg / 250 seeds' },
  { key: 'countryOfOrigin', label: 'Country of origin', kind: 'text', show: 'spec', placeholder: 'India' },
  { key: 'manufacturedBy', label: 'Manufactured / grown by', kind: 'text', show: 'spec' },
  { key: 'marketedBy', label: 'Marketed by', kind: 'text', show: 'spec', placeholder: 'EcoTrivia' },
];

export const LIST_MAX_ITEMS = 12;
export const LIST_ITEM_MAX_LENGTH = 300;
export const TEXT_MAX_LENGTH = 120;
export const PRODUCT_TAGLINE_MAX_LENGTH = 120;
export const PRODUCT_FAQ_MAX = 10;

export interface ProductFaq {
  question: string;
  answer: string;
}

/** Every field a product of this type can have: its own first, then the common ones. */
export const fieldsFor = (type: ProductType): AttributeField[] => [...PRODUCT_TYPE_SPECS[type].fields, ...COMMON_FIELDS];

/**
 * The product type a category gives its products: its own, else its nearest parent's.
 * undefined = the admin chooses one per product (e.g. Gifting).
 */
export function effectiveProductType(
  categoryId: string | null | undefined,
  categories: { id: string; parentId: string | null; productType?: ProductType | null }[],
): ProductType | undefined {
  const byId = new Map(categories.map((c) => [c.id, c]));
  for (let c = categoryId ? byId.get(categoryId) : undefined, hops = 0; c && hops < 10; c = c.parentId ? byId.get(c.parentId) : undefined, hops++) {
    if (c.productType) return c.productType;
  }
  return undefined;
}

const isRange = (v: unknown): v is AttributeRange =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && 'min' in v && 'max' in v;

/**
 * Checks and tidies details for a type: trims text, drops empty values, refuses unknown keys
 * and out-of-range numbers. Used by the API (authoritative) and the admin form (instant feedback).
 */
export function cleanAttributes(
  type: ProductType,
  input: Record<string, unknown>,
): { value: ProductAttributes; errors: Record<string, string> } {
  const fields = new Map(fieldsFor(type).map((f) => [f.key, f]));
  const value: ProductAttributes = {};
  const errors: Record<string, string> = {};

  for (const [key, raw] of Object.entries(input ?? {})) {
    const f = fields.get(key);
    if (!f) {
      errors[key] = `"${key}" is not a ${PRODUCT_TYPE_SPECS[type].label.toLowerCase()} detail`;
      continue;
    }
    if (raw === null || raw === undefined || raw === '') continue;
    const inBounds = (n: number) => (f.min === undefined || n >= f.min) && (f.max === undefined || n <= f.max);
    const bounds = `between ${f.min ?? 0} and ${f.max ?? '∞'}`;

    switch (f.kind) {
      case 'text': {
        const s = String(raw).trim();
        if (!s) break;
        if (s.length > TEXT_MAX_LENGTH) errors[key] = `${f.label}: at most ${TEXT_MAX_LENGTH} characters`;
        else value[key] = s;
        break;
      }
      case 'select': {
        const s = String(raw).trim();
        if (!f.options?.includes(s)) errors[key] = `${f.label}: choose one of the listed options`;
        else value[key] = s;
        break;
      }
      case 'yesno':
        if (typeof raw !== 'boolean') errors[key] = `${f.label}: yes or no`;
        else value[key] = raw;
        break;
      case 'number': {
        const n = typeof raw === 'number' ? raw : Number(raw);
        if (!Number.isFinite(n) || !inBounds(n)) errors[key] = `${f.label}: a number ${bounds}`;
        else value[key] = Math.round(n * 100) / 100;
        break;
      }
      case 'range': {
        if (!isRange(raw)) {
          errors[key] = `${f.label}: give a from and to number`;
          break;
        }
        const min = Number(raw.min);
        const max = Number(raw.max);
        if (!Number.isFinite(min) || !Number.isFinite(max) || !inBounds(min) || !inBounds(max)) errors[key] = `${f.label}: numbers ${bounds}`;
        else if (max < min) errors[key] = `${f.label}: "to" must not be smaller than "from"`;
        else value[key] = { min, max };
        break;
      }
      case 'list': {
        if (!Array.isArray(raw)) {
          errors[key] = `${f.label}: a list of points`;
          break;
        }
        const items = raw.map((x) => String(x).trim()).filter(Boolean);
        if (items.length > LIST_MAX_ITEMS) errors[key] = `${f.label}: at most ${LIST_MAX_ITEMS} points`;
        else if (items.some((x) => x.length > LIST_ITEM_MAX_LENGTH)) errors[key] = `${f.label}: each point at most ${LIST_ITEM_MAX_LENGTH} characters`;
        else if (items.length) value[key] = items;
        break;
      }
    }
  }
  return { value, errors };
}

/** A detail as text for the store: "3–4 days", "70%", "Yes". */
export function formatAttribute(f: AttributeField, v: AttributeValue): string {
  const unit = (n: number) => (f.unit ? (f.unit === '%' ? `${n}%` : `${n} ${f.unit}`) : String(n));
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (typeof v === 'number') return unit(v);
  if (Array.isArray(v)) return v.join(', ');
  if (isRange(v)) return v.min === v.max ? unit(v.min) : f.unit === '%' ? `${v.min}–${v.max}%` : `${v.min}–${v.max}${f.unit ? ` ${f.unit}` : ''}`;
  return v;
}

export interface LabelValue {
  label: string;
  value: string;
  /** The field it comes from (absent for free rows), e.g. for an icon. */
  key?: string;
}

/** What the product page shows, already in display order and formatted. */
export interface ProductPresentation {
  /** Quick facts under the name. */
  facts: LabelValue[];
  /** One line with an info icon under the name (e.g. what the photos show). */
  note?: string;
  /** Bullet sections below the photos (e.g. Sowing, How to use). */
  sections: { title: string; items: string[] }[];
  /** Specifications table. */
  specs: LabelValue[];
}

/** Lays out a product's details for its page. `extraSpecs` (free label/value rows) join the specs table. */
export function presentProduct(type: ProductType, attributes: ProductAttributes, extraSpecs: LabelValue[] = []): ProductPresentation {
  const out: ProductPresentation = { facts: [], sections: [], specs: [] };
  for (const f of fieldsFor(type)) {
    const v = attributes[f.key];
    if (v === undefined) continue;
    if (f.show === 'note' && typeof v === 'string') out.note = v;
    else if (f.show === 'section' && Array.isArray(v)) out.sections.push({ title: f.label, items: v });
    else if (f.show === 'strip') out.facts.push({ key: f.key, label: f.label, value: formatAttribute(f, v) });
    else out.specs.push({ key: f.key, label: f.label, value: formatAttribute(f, v) });
  }
  // Quick facts are listed in the specifications too, so the table is complete on its own.
  out.specs = [...out.facts, ...out.specs.filter((s) => !COMMON_FIELDS.some((c) => c.label === s.label)), ...extraSpecs, ...out.specs.filter((s) => COMMON_FIELDS.some((c) => c.label === s.label))];
  return out;
}

/**
 * Details a collection can be filtered by: every select or yes/no field of the given types,
 * merged by key (the first type's label wins), in spec order.
 */
export function filterableFields(types: ProductType[]): AttributeField[] {
  const out = new Map<string, AttributeField>();
  for (const t of types) {
    for (const f of fieldsFor(t)) if ((f.kind === 'select' || f.kind === 'yesno') && !out.has(f.key)) out.set(f.key, f);
  }
  return [...out.values()];
}
