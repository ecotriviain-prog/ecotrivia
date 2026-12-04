/** One stored size of an uploaded image (WebP). */
export interface MediaVariant {
  width: number;
  height: number;
  /** Ready-to-use address, built from MEDIA_PUBLIC_BASE_URL + the stored key. */
  url: string;
}

/** What an uploaded image is for; decides its shape and sizes. */
export type MediaKind = 'hero-desktop' | 'hero-mobile' | 'product' | 'promo' | 'tile' | 'logo' | 'review';

export interface MediaAsset {
  id: string;
  kind: MediaKind;
  /** Largest stored size. */
  width: number;
  height: number;
  /** Smallest first. */
  variants: MediaVariant[];
}

export interface MediaSpec {
  /** Shown to the admin, e.g. "Desktop banner". */
  label: string;
  /** Width ÷ height the image is cropped to. */
  ratio: number;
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
};

/** Kinds the admin uploads (review photos come from customers). */
export const ADMIN_MEDIA_KINDS = (Object.keys(MEDIA_SPECS) as MediaKind[]).filter((k) => k !== 'review');

export const MEDIA_MAX_BYTES = 10 * 1024 * 1024;
export const MEDIA_ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
