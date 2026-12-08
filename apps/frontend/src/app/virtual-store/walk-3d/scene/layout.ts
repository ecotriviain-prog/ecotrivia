/**
 * Where everything stands, in metres. You start on the street (+z), facing the shop front.
 * Walk in through the sliding doors; aisles run front to back, one per category.
 *
 *          back wall: living green wall + brand sign
 *   ┌────────────────────────────────────────┐
 *   │  ▌▐   ▌▐   ▌▐   ▌▐   ▌▐   ▌▐            │  ▌▐ = the two shelf units of an aisle
 *   │                                         │
 *   │   (display table)        [counter]      │
 *   └──────────────[ doors ]──────────────────┘  ← glass shop front (FRONT_Z)
 *        planters   sidewalk   planters
 *   ═══════════════════ road ═══════════════════
 */

export type Quality = 'high' | 'low';

export const EYE_HEIGHT = 1.6;
export const ROOM_HEIGHT = 4.2;
/** The building is taller than the shop floor's ceiling (roof, sign band). */
export const BUILDING_HEIGHT = 6.9;

/** Centre-to-centre distance between aisles. */
export const AISLE_SPACING = 4.8;
export const AISLE_LENGTH = 7.2;
/** Walking space between the two shelf faces of an aisle. */
export const CORRIDOR = 2.4;
export const SHELF_DEPTH = 0.5;
export const SHELF_HEIGHT = 2.2;
/** Heights of the shelf boards products stand on. */
export const SHELF_BOARDS = [0.62, 1.12, 1.62];
export const SLOTS_PER_ROW = 8;
export const CARD_SIZE = 0.44;

export const AISLES_FRONT_Z = -1.5;
/** The glass shop front. */
export const FRONT_Z = 8.5;
export const DOOR_WIDTH = 3.2;
export const SIDEWALK_DEPTH = 5;
export const ROAD_DEPTH = 9;
/** Where the street side of the road ends (a far pavement beyond it). */
export const STREET_END_Z = FRONT_Z + SIDEWALK_DEPTH + ROAD_DEPTH + 8;

/** Feature pieces inside, by the entrance. */
export const DISPLAY_TABLE = { x: -2.8, z: 3.4, radius: 1.1 };
export const COUNTER = { x: 4.4, z: 4.6, width: 3, depth: 0.8 };

export interface Rect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Slot {
  position: [number, number, number];
  rotationY: number;
}

export interface Spot {
  x: number;
  z: number;
  /** Direction to face: 0 looks into the shop (towards -z). */
  yaw: number;
}

export const aisleCenterX = (index: number, count: number) => (index - (count - 1) / 2) * AISLE_SPACING;

/** The shop floor inside the walls. */
export function shopBounds(count: number): Rect & { width: number; depth: number; centerZ: number } {
  const half = Math.max(((count - 1) / 2) * AISLE_SPACING + AISLE_SPACING / 2 + 2.5, 8);
  const minZ = AISLES_FRONT_Z - AISLE_LENGTH - 3.5;
  const maxZ = FRONT_Z;
  return { minX: -half, maxX: half, minZ, maxZ, width: half * 2, depth: maxZ - minZ, centerZ: (minZ + maxZ) / 2 };
}

/** Everywhere you may walk: the shop plus the street in front of it. */
export function walkBounds(count: number): Rect {
  const shop = shopBounds(count);
  return { minX: shop.minX - 10, maxX: shop.maxX + 10, minZ: shop.minZ, maxZ: STREET_END_Z - 1 };
}

export const shelfCenterX = (aisleX: number, side: -1 | 1) => aisleX + side * (CORRIDOR / 2 + SHELF_DEPTH / 2);
export const shelfCenterZ = AISLES_FRONT_Z - AISLE_LENGTH / 2;

/** What you can't walk through: shelves, the building's walls (except the doorway) and furniture. */
export function blockers(count: number): Rect[] {
  const rects: Rect[] = [];
  for (let i = 0; i < count; i++) {
    const x = aisleCenterX(i, count);
    for (const side of [-1, 1] as const) {
      const cx = shelfCenterX(x, side);
      rects.push({ minX: cx - SHELF_DEPTH / 2, maxX: cx + SHELF_DEPTH / 2, minZ: AISLES_FRONT_Z - AISLE_LENGTH, maxZ: AISLES_FRONT_Z });
    }
  }
  const shop = shopBounds(count);
  const t = 0.15;
  // Shop front, either side of the doors.
  rects.push({ minX: shop.minX, maxX: -DOOR_WIDTH / 2, minZ: FRONT_Z - t, maxZ: FRONT_Z + t });
  rects.push({ minX: DOOR_WIDTH / 2, maxX: shop.maxX, minZ: FRONT_Z - t, maxZ: FRONT_Z + t });
  // Side walls (from outside and inside).
  rects.push({ minX: shop.minX - t, maxX: shop.minX + t, minZ: shop.minZ, maxZ: FRONT_Z });
  rects.push({ minX: shop.maxX - t, maxX: shop.maxX + t, minZ: shop.minZ, maxZ: FRONT_Z });
  // Planters outside, each side of the entrance.
  for (const side of [-1, 1]) {
    const cx = side * (DOOR_WIDTH / 2 + 1.9);
    rects.push({ minX: cx - 1.3, maxX: cx + 1.3, minZ: FRONT_Z + 0.4, maxZ: FRONT_Z + 1.2 });
  }
  // Display table and counter inside.
  const r = DISPLAY_TABLE.radius;
  rects.push({ minX: DISPLAY_TABLE.x - r, maxX: DISPLAY_TABLE.x + r, minZ: DISPLAY_TABLE.z - r, maxZ: DISPLAY_TABLE.z + r });
  rects.push({
    minX: COUNTER.x - COUNTER.width / 2, maxX: COUNTER.x + COUNTER.width / 2,
    minZ: COUNTER.z - COUNTER.depth / 2, maxZ: COUNTER.z + COUNTER.depth / 2,
  });
  return rects;
}

/**
 * Display places in one aisle, best first: eye-level shelves on both sides from the front,
 * then the top shelves, then the low ones. Product photos face into the aisle.
 */
export function aisleSlots(aisleX: number): Slot[] {
  const step = AISLE_LENGTH / SLOTS_PER_ROW;
  const slots: Slot[] = [];
  for (const level of [1, 2, 0]) {
    for (let k = 0; k < SLOTS_PER_ROW; k++) {
      for (const side of [-1, 1] as const) {
        slots.push({
          position: [aisleX + side * (CORRIDOR / 2 + 0.14), SHELF_BOARDS[level] + CARD_SIZE / 2 + 0.03, AISLES_FRONT_Z - (k + 0.5) * step],
          rotationY: side < 0 ? Math.PI / 2 : -Math.PI / 2,
        });
      }
    }
  }
  return slots;
}

/** Across the road, where the whole shop front and the sky above it are in view. */
export const streetSpot: Spot = { x: 0, z: STREET_END_Z - 2.5, yaw: 0 };
/** Just inside the doors. */
export const entranceSpot: Spot = { x: 0, z: FRONT_Z - 1.6, yaw: 0 };
export const aisleEntrance = (aisleX: number): Spot => ({ x: aisleX, z: AISLES_FRONT_Z + 1.4, yaw: 0 });
