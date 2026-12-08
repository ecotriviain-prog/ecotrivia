/**
 * The tour: one 360° panorama per zone of the greenhouse nursery, arrows between zones, and dots
 * on the shelves where real products sit. Angles are in degrees from the panorama's centre:
 * yaw turns left (+) / right (−), pitch looks up (+) / down (−).
 *
 * A zone shows either a 360° panorama, or a wide picture (`image`) on a gently curved wall you can pan
 * and zoom within. On a wide picture, places are given as image positions (`u` across, `v` down, 0–1),
 * which makes them easy to read off the picture. Until a zone has either, a drawn stand-in is shown.
 */

export type ZoneId = 'outside' | 'hall' | 'indoor' | 'flowering' | 'accessories' | 'seeds';

/** A point on a wide picture: 0–1 across from the left, 0–1 down from the top. */
export interface ImagePoint {
  u: number;
  v: number;
}

export interface ZoneLink {
  to: ZoneId;
  /** 360° zones: direction of the floor arrow (pitch defaults to the floor ahead). */
  yaw?: number;
  pitch?: number;
  /** Wide pictures: where the arrow goes, or the centre of a sign already in the picture. */
  at?: ImagePoint;
  /** A sign in the picture becomes the button: its size as fractions of the picture. */
  sign?: { w: number; h: number };
}

export interface ProductSource {
  /** Category slug; products in stock, the store's own order. */
  category: string;
  count: number;
}

export interface Spot {
  yaw: number;
  pitch: number;
}

export interface WideImage {
  url: string;
  /** Width ÷ height of the picture. */
  aspect: number;
  /** How far round it wraps, in degrees (about the angle the picture was "taken" with). */
  span: number;
}

export interface Zone {
  id: ZoneId;
  name: string;
  /** Equirectangular 360° image (2:1). */
  panorama?: string;
  /** Or a wide picture. */
  image?: WideImage;
  /** Which way you face on arriving. */
  startYaw: number;
  links: ZoneLink[];
  products: ProductSource[];
  /** Where products show, filled in order; spread evenly when not given. */
  spots?: (Spot | ImagePoint)[];
  /** Place on the minimap, in a 100 × 100 plan (y grows towards the street). */
  map: { x: number; y: number; w: number; h: number };
}

export const ZONES: Zone[] = [
  {
    id: 'outside',
    name: 'Outside',
    startYaw: 0,
    links: [{ to: 'hall', yaw: 0 }],
    products: [],
    map: { x: 30, y: 86, w: 40, h: 12 },
  },
  {
    id: 'hall',
    name: 'Main hall',
    image: { url: '/tour/main-hall.jpg', aspect: 1672 / 941, span: 100 },
    startYaw: 0,
    // The four boards on the signpost in the picture are the way to each section.
    links: [
      { to: 'indoor', at: { u: 0.169, v: 0.398 }, sign: { w: 0.206, h: 0.064 } },
      { to: 'flowering', at: { u: 0.169, v: 0.468 }, sign: { w: 0.206, h: 0.064 } },
      { to: 'accessories', at: { u: 0.169, v: 0.54 }, sign: { w: 0.206, h: 0.064 } },
      { to: 'seeds', at: { u: 0.169, v: 0.612 }, sign: { w: 0.206, h: 0.064 } },
      { to: 'outside', at: { u: 0.5, v: 0.9 } },
    ],
    products: [{ category: 'gifting', count: 6 }, { category: 'xl-plants', count: 4 }],
    spots: [
      { u: 0.44, v: 0.6 }, { u: 0.56, v: 0.6 }, // top of the round display
      { u: 0.4, v: 0.76 }, { u: 0.6, v: 0.76 }, // its lower tier
      { u: 0.74, v: 0.44 }, { u: 0.77, v: 0.56 }, // shelves on the right
      { u: 0.93, v: 0.63 }, // plants by the green wall
      { u: 0.3, v: 0.5 }, // shelves at the back left
      { u: 0.06, v: 0.27 }, // high shelf, left
      { u: 0.07, v: 0.78 }, // flowers by the signpost
    ],
    map: { x: 32, y: 40, w: 36, h: 40 },
  },
  {
    id: 'indoor',
    name: 'Indoor Plants',
    startYaw: 0,
    links: [{ to: 'hall', yaw: 180 }, { to: 'seeds', yaw: 110 }],
    products: [{ category: 'indoor-plants', count: 10 }, { category: 'low-light-plants', count: 4 }],
    map: { x: 4, y: 40, w: 26, h: 40 },
  },
  {
    id: 'flowering',
    name: 'Flowering Plants',
    startYaw: 0,
    links: [{ to: 'hall', yaw: 180 }, { to: 'accessories', yaw: -110 }],
    products: [{ category: 'tiger-lily-bulbs', count: 6 }, { category: 'flower-seeds', count: 6 }],
    map: { x: 70, y: 40, w: 26, h: 40 },
  },
  {
    id: 'accessories',
    name: 'Garden Accessories',
    startYaw: 0,
    links: [{ to: 'hall', yaw: 180 }, { to: 'flowering', yaw: 110 }],
    products: [{ category: 'ceramic-pots', count: 6 }, { category: 'watering-tools', count: 6 }],
    map: { x: 52, y: 4, w: 44, h: 34 },
  },
  {
    id: 'seeds',
    name: 'Seeds & Care',
    startYaw: 0,
    links: [{ to: 'hall', yaw: 180 }, { to: 'indoor', yaw: -110 }],
    products: [{ category: 'seeds', count: 8 }, { category: 'potting-mix-fertilizers', count: 4 }],
    map: { x: 4, y: 4, w: 46, h: 34 },
  },
];

export const zoneById = (id: ZoneId) => ZONES.find((z) => z.id === id)!;

/** Default product dots: two staggered rows across the view ahead, clear of the floor arrows. */
export function spreadSpots(n: number): Spot[] {
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    return { yaw: 110 - t * 220, pitch: i % 2 ? -6 : 6 };
  });
}

/** Wide picture geometry: its height on the curved wall, relative to the wall's radius. */
const wallHeight = (img: WideImage) => (img.span * Math.PI) / 180 / img.aspect;

/** A place in a zone as yaw / pitch in degrees. */
export function toSpot(zone: Zone, place: Spot | ImagePoint): Spot {
  if (!('u' in place)) return place;
  const img = zone.image;
  if (!img) return { yaw: 0, pitch: 0 };
  return {
    yaw: (0.5 - place.u) * img.span,
    pitch: (Math.atan((0.5 - place.v) * wallHeight(img)) * 180) / Math.PI,
  };
}

/** A sign's size on a wide picture, in radians across and up (for sizing its button). */
export function signSize(zone: Zone, sign: { w: number; h: number }): [number, number] {
  const img = zone.image!;
  return [(sign.w * img.span * Math.PI) / 180, sign.h * wallHeight(img)];
}

/** Where a link's marker goes. */
export function linkSpot(zone: Zone, link: ZoneLink, floorPitch: number): Spot {
  if (link.at) return toSpot(zone, link.at);
  return { yaw: link.yaw ?? 0, pitch: link.pitch ?? floorPitch };
}
