/**
 * Store settings: what the store promises shoppers. Promises start OFF and are shown only
 * when the admin turns them on, so the store only offers what the team actually does.
 */

/** A group of PIN codes that share delivery times, e.g. "Your city" = 560, 561, 562. */
export interface DeliveryZone {
  label: string;
  /** PIN code beginnings (2–6 digits); the longest match wins. */
  prefixes: string[];
  minDays: number;
  maxDays: number;
}

/** How long orders take: dispatch, then travel time by zone. */
export interface DeliveryPlan {
  /** Working days to pack and hand over (0 = same day). */
  dispatchDays: number;
  /** Orders placed at or after this hour (India time) count from the next day. */
  cutoffHour: number;
  /** Days of the week the team dispatches (0 = Sunday … 6 = Saturday). */
  shipDays: number[];
  /** Up to two zones checked before the rest of India. */
  zones: DeliveryZone[];
  /** Everywhere else. */
  rest: { minDays: number; maxDays: number };
}

export interface DeliveryCharges {
  /** Charged below `freeOver` (0 = delivery always free). */
  fee: number;
  /** Items worth this much or more ship free; undefined = no free-delivery offer. */
  freeOver?: number;
}

/** What shoppers may see. Optional promises are absent while off. */
export interface StoreSettings {
  /** Shoppers can add a gift message at checkout; the team packs it with the order. */
  giftNotes: boolean;
  delivery: DeliveryCharges;
  /** Estimated delivery dates at checkout (absent while off). */
  estimate?: DeliveryPlan;
  /** Returns accepted within this many days of delivery (absent while off). */
  returnsDays?: number;
  /** Plants that arrive damaged are replaced if reported within this many days (absent while off). */
  guaranteeDays?: number;
}

/** Admin view: every value, including plans kept while switched off. */
export interface AdminStoreSettings {
  giftNotes: boolean;
  delivery: DeliveryCharges;
  estimateOn: boolean;
  plan: DeliveryPlan;
  returnsDays: number | null;
  guaranteeDays: number | null;
  updatedAt?: string;
  /** Admin email of the last change. */
  updatedBy?: string;
}

export type StoreSettingsInput = Omit<AdminStoreSettings, 'updatedAt' | 'updatedBy'>;

export const DEFAULT_DELIVERY_PLAN: DeliveryPlan = {
  dispatchDays: 1,
  cutoffHour: 14,
  shipDays: [1, 2, 3, 4, 5, 6],
  zones: [
    { label: 'Your city', prefixes: [], minDays: 1, maxDays: 2 },
    { label: 'Nearby', prefixes: [], minDays: 2, maxDays: 4 },
  ],
  rest: { minDays: 4, maxDays: 8 },
};

/** Today's charges (₹79 below ₹999) are kept as the starting values; change them in settings. */
export const DEFAULT_DELIVERY_CHARGES: DeliveryCharges = { fee: 79, freeOver: 999 };

export const DEFAULT_STORE_SETTINGS: StoreSettings = { giftNotes: false, delivery: DEFAULT_DELIVERY_CHARGES };

export const SETTINGS_LIMITS = {
  feeMax: 1000,
  freeOverMax: 100_000,
  dispatchDaysMax: 7,
  travelDaysMax: 30,
  zonesMax: 2,
  zoneLabelMax: 30,
  prefixesMax: 60,
  returnsDaysMax: 60,
  guaranteeDaysMax: 15,
} as const;

export const GIFT_NOTE_MAX = 250;

export const PIN_PATTERN = /^[1-9][0-9]{5}$/;
export const PIN_PREFIX_PATTERN = /^[1-9][0-9]{1,5}$/;

/** Tidies a typed gift message: plain line breaks, no control characters, at most one blank line in a row. */
export const cleanGiftMessage = (text: string) =>
  text
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
