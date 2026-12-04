/**
 * Store settings: things the store promises shoppers, each OFF until the admin turns it on,
 * so the store only offers what the team actually does.
 */
export interface StoreSettings {
  /** Shoppers can add a gift message at checkout; the team packs it with the order. */
  giftNotes: boolean;
}

export interface AdminStoreSettings extends StoreSettings {
  updatedAt?: string;
  /** Admin email of the last change. */
  updatedBy?: string;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = { giftNotes: false };

export const GIFT_NOTE_MAX = 250;

/** Tidies a typed gift message: plain line breaks, no control characters, at most one blank line in a row. */
export const cleanGiftMessage = (text: string) =>
  text
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
