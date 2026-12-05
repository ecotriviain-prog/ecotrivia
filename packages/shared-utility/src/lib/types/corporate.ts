/**
 * Corporate gifting: a product with bulk pricing is sold by quote request only. Its page shows the
 * admin's quantity tiers (each with its own % off) and sends enquiries the team follows up in
 * /admin/enquiries. Every tier, saving and perk is entered by the admin; nothing is invented here.
 */

/** One quantity band: `min`–`max` units (max null = "and more", last tier only) at `percentOff`. */
export interface BulkTier {
  min: number;
  max: number | null;
  percentOff: number;
}

export interface BulkPricing {
  /** 1–4 bands in rising order, e.g. 30–50, 51–100, 101+. The first band's min is the minimum order. */
  tiers: BulkTier[];
  /** Short lines shown as chips, e.g. "GST invoice available" (only what the shop really offers). */
  perks: string[];
}

export const BULK_LIMITS = {
  maxTiers: 4,
  maxQuantity: 100_000,
  maxPercentOff: 90,
  maxPerks: 4,
  perkMax: 40,
} as const;

/** "30–50" or "101+". */
export const tierLabel = (t: BulkTier) => (t.max === null ? `${t.min}+` : `${t.min}–${t.max}`);

/** Price of one unit in a tier, rounded to the rupee. */
export const tierUnitPrice = (price: number, t: BulkTier) => Math.round((price * (100 - t.percentOff)) / 100);

/**
 * Checks tiers and perks: whole numbers, rising bands that don't overlap, an open band only at the end.
 * Returns the tidied value or the first problem. Used by the API (authoritative) and the admin form.
 */
export function cleanBulkPricing(input: BulkPricing): { value?: BulkPricing; error?: string } {
  const tiers = input.tiers ?? [];
  if (tiers.length < 1) return { error: 'Add at least one quantity band' };
  if (tiers.length > BULK_LIMITS.maxTiers) return { error: `At most ${BULK_LIMITS.maxTiers} quantity bands` };
  const whole = (n: unknown, lo: number, hi: number) => Number.isInteger(n) && (n as number) >= lo && (n as number) <= hi;
  for (const [i, t] of tiers.entries()) {
    const n = `Band ${i + 1}`;
    if (!whole(t.min, 1, BULK_LIMITS.maxQuantity)) return { error: `${n}: “from” must be a whole number of at least 1` };
    if (t.max !== null && !whole(t.max, t.min, BULK_LIMITS.maxQuantity)) return { error: `${n}: “to” must not be smaller than “from”` };
    if (t.max === null && i < tiers.length - 1) return { error: `${n}: only the last band can be open-ended (“and more”)` };
    if (!whole(t.percentOff, 0, BULK_LIMITS.maxPercentOff)) return { error: `${n}: % off must be a whole number from 0 to ${BULK_LIMITS.maxPercentOff}` };
    const prev = tiers[i - 1];
    if (prev && prev.max !== null && t.min <= prev.max) return { error: `${n} starts inside band ${i}; start it above ${prev.max}` };
  }
  const perks = (input.perks ?? []).map((p) => p.trim()).filter(Boolean);
  if (perks.length > BULK_LIMITS.maxPerks) return { error: `At most ${BULK_LIMITS.maxPerks} perks` };
  if (perks.some((p) => p.length > BULK_LIMITS.perkMax)) return { error: `Each perk can be at most ${BULK_LIMITS.perkMax} characters` };
  return { value: { tiers: tiers.map((t) => ({ min: t.min, max: t.max, percentOff: t.percentOff })), perks } };
}

// ─── Enquiries ───

/** QUOTE = the short form beside the tiers; CALLBACK = the full call-back form below;
 *  SERVICE = the Garden Services call-back form (no product: a city and a service instead). */
export type EnquirySource = 'QUOTE' | 'CALLBACK' | 'SERVICE';
export const ENQUIRY_SOURCE_LABEL: Record<EnquirySource, string> = { QUOTE: 'Quote', CALLBACK: 'Call-back', SERVICE: 'Garden services' };
export type EnquiryStatus = 'NEW' | 'CONTACTED' | 'CLOSED';
export const ENQUIRY_STATUSES: EnquiryStatus[] = ['NEW', 'CONTACTED', 'CLOSED'];
export const ENQUIRY_STATUS_LABEL: Record<EnquiryStatus, string> = { NEW: 'New', CONTACTED: 'Contacted', CLOSED: 'Closed' };
export type EnquiryLocations = 'SINGLE' | 'MULTIPLE';
export const ENQUIRY_LOCATIONS_LABEL: Record<EnquiryLocations, string> = { SINGLE: 'Single location', MULTIPLE: 'Multiple locations' };

export const ENQUIRY_LIMITS = { nameMax: 80, emailMax: 200, companyMax: 120, quantityMax: 40, noteMax: 2000, cityMax: 40, serviceMax: 60, messageMax: 500 } as const;

/** What a product page sends. The call-back form also needs email, company and locations.
 *  The Garden Services form sends no product but a city and a service from its section's lists. */
export interface EnquiryInput {
  source: EnquirySource;
  /** The product page it came from (not for SERVICE). */
  productId?: string;
  variantId?: string;
  name: string;
  /** 10 digits. */
  phone: string;
  email?: string;
  company?: string;
  /** A tier label of the product, e.g. "30–50". */
  quantity?: string;
  locations?: EnquiryLocations;
  /** SERVICE: one of the form's cities and services, and an optional message. */
  city?: string;
  service?: string;
  message?: string;
}

export interface AdminEnquiry {
  id: string;
  source: EnquirySource;
  status: EnquiryStatus;
  product?: { id: string; slug: string };
  productName?: string;
  variantName?: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  quantity?: string;
  locations?: EnquiryLocations;
  city?: string;
  service?: string;
  message?: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminEnquiryUpdate {
  status: EnquiryStatus;
  note: string;
}
