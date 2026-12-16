/** One stored size of an uploaded image (WebP). */
export interface MediaVariant {
  width: number;
  height: number;
  /** Ready-to-use address, built from MEDIA_PUBLIC_BASE_URL + the stored key. */
  url: string;
}

/** What an uploaded image is for; decides its shape and sizes. */
export type MediaKind = 'hero-desktop' | 'hero-mobile' | 'product' | 'promo' | 'tile' | 'logo' | 'review' | 'return';

export interface MediaAsset {
  id: string;
  kind: MediaKind;
  /** Largest stored size. */
  width: number;
  height: number;
  /** Smallest first. */
  variants: MediaVariant[];
  /** Who took it and under which licence, for photos that aren't the shop's own. */
  credit?: PhotoCredit;
}

/**
 * Attribution for a freely licensed photo (e.g. from Wikimedia Commons): Creative Commons licences
 * require the author, the licence and a link to the source wherever the photo is shown.
 */
export interface PhotoCredit {
  /** Plain text, e.g. "H. Zell". */
  author: string;
  /** Short name, e.g. "CC BY-SA 3.0" or "Public domain". */
  license: string;
  licenseUrl?: string;
  /** The photo's own page, e.g. its Wikimedia Commons file page. */
  sourceUrl: string;
}

export const PHOTO_CREDIT_LIMITS = { authorMax: 200, licenseMax: 60, urlMax: 500 } as const;

/** Checks a credit; returns the tidied value or the first problem. */
export function cleanPhotoCredit(input: unknown): { value?: PhotoCredit; error?: string } {
  if (!input || typeof input !== 'object') return { error: 'Photo credit must be an object' };
  const c = input as Record<string, unknown>;
  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const url = (v: unknown) => /^https:\/\/[^\s]+$/.test(text(v));
  const author = text(c.author);
  const license = text(c.license);
  if (!author || author.length > PHOTO_CREDIT_LIMITS.authorMax) return { error: 'Photo credit needs the author' };
  if (!license || license.length > PHOTO_CREDIT_LIMITS.licenseMax) return { error: 'Photo credit needs the licence' };
  if (!url(c.sourceUrl) || text(c.sourceUrl).length > PHOTO_CREDIT_LIMITS.urlMax) return { error: 'Photo credit needs an https link to the source' };
  if (c.licenseUrl !== undefined && c.licenseUrl !== '' && (!url(c.licenseUrl) || text(c.licenseUrl).length > PHOTO_CREDIT_LIMITS.urlMax)) {
    return { error: 'The licence link must be an https address' };
  }
  return { value: { author, license, sourceUrl: text(c.sourceUrl), ...(text(c.licenseUrl) && { licenseUrl: text(c.licenseUrl) }) } };
}

/** One row of the public photo credits page. */
export interface PhotoCreditEntry {
  product: { slug: string; name: string };
  /** Smallest stored size, for a thumbnail. */
  thumbnail: MediaVariant[];
  credit: PhotoCredit;
}

export interface MediaSpec {
  /** Shown to the admin, e.g. "Desktop banner". */
  label: string;
  /** Width ÷ height the image is cropped to (ignored with keepShape). */
  ratio: number;
  /** Never cropped: the whole picture is kept at its own shape (photos used as evidence). */
  keepShape?: boolean;
  /** Shown to the admin, e.g. "3 : 1". */
  ratioLabel: string;
  /** Recommended upload size. */
  idealWidth: number;
  idealHeight: number;
  /** Smaller uploads are refused (they'd look blurry). */
  minWidth: number;
  minHeight: number;
  /** Widths we store, largest first. */
  widths: number[];
}

/** Upload rules per kind. The server crops from the centre to `ratio`, then resizes to `widths`. */
export const MEDIA_SPECS: Record<MediaKind, MediaSpec> = {
  'hero-desktop': {
    label: 'Desktop banner',
    ratio: 3,
    ratioLabel: '3 : 1',
    idealWidth: 1920,
    idealHeight: 640,
    minWidth: 1440,
    minHeight: 480,
    widths: [1920, 1440, 960],
  },
  'hero-mobile': {
    label: 'Mobile banner',
    ratio: 4 / 5,
    ratioLabel: '4 : 5',
    idealWidth: 1080,
    idealHeight: 1350,
    minWidth: 720,
    minHeight: 900,
    widths: [1080, 720, 480],
  },
  product: {
    label: 'Product photo',
    ratio: 1,
    ratioLabel: '1 : 1',
    idealWidth: 1200,
    idealHeight: 1200,
    minWidth: 600,
    minHeight: 600,
    widths: [1200, 800, 400],
  },
  // Home-page sections (/admin/home-sections).
  promo: {
    label: 'Picture (4 : 3)',
    ratio: 4 / 3,
    ratioLabel: '4 : 3',
    idealWidth: 1200,
    idealHeight: 900,
    minWidth: 800,
    minHeight: 600,
    widths: [1200, 800, 400],
  },
  tile: {
    label: 'Square picture',
    ratio: 1,
    ratioLabel: '1 : 1',
    idealWidth: 1000,
    idealHeight: 1000,
    minWidth: 600,
    minHeight: 600,
    widths: [1000, 600, 400],
  },
  logo: {
    label: 'Logo (5 : 2)',
    ratio: 5 / 2,
    ratioLabel: '5 : 2',
    idealWidth: 500,
    idealHeight: 200,
    minWidth: 250,
    minHeight: 100,
    widths: [500, 250],
  },
  // Customers' photos on their reviews (uploaded from the store, not the admin).
  review: {
    label: 'Review photo',
    ratio: 1,
    ratioLabel: '1 : 1',
    idealWidth: 1000,
    idealHeight: 1000,
    minWidth: 300,
    minHeight: 300,
    widths: [1000, 400],
  },
  // Customers' photos of a damaged or wrong item (a return request): kept whole, never cropped.
  return: {
    label: 'Return photo',
    ratio: 1,
    ratioLabel: 'any shape',
    keepShape: true,
    idealWidth: 1600,
    idealHeight: 1200,
    minWidth: 300,
    minHeight: 300,
    widths: [1600, 400],
  },
};

/** Kinds the admin uploads (review and return photos come from customers). */
export const ADMIN_MEDIA_KINDS = (Object.keys(MEDIA_SPECS) as MediaKind[]).filter((k) => k !== 'review' && k !== 'return');

export const MEDIA_MAX_BYTES = 10 * 1024 * 1024;
export const MEDIA_ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
