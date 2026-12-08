import { useFrame, useThree } from '@react-three/fiber';
import { Ref, useEffect, useImperativeHandle, useRef } from 'react';
import { EYE_HEIGHT, FRONT_Z, Rect, Spot } from './layout';

export interface WalkApi {
  /** Walk to a point on the floor (tap / click). */
  walkTo: (x: number, z: number) => void;
  /** Go to a spot and face its direction (aisle buttons). */
  goTo: (spot: Spot) => void;
}

interface Props {
  ref?: Ref<WalkApi>;
  start: Spot;
  bounds: Rect;
  blockers: Rect[];
  /** Jump instead of gliding (reduced motion). */
  instant: boolean;
  /** First time the shopper looks or moves (hides the hint). */
  onInteract?: () => void;
}

const WALK_SPEED = 2.4;
const RUN_SPEED = 4.2;
const GLIDE_SPEED = 3.2;
const BODY = 0.35; // keep this far from shelves and walls

const KEYS: Record<string, [number, number]> = {
  KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};

const angleDiff = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/**
 * First-person walking at eye height. Drag to look around; tap the floor to walk there;
 * WASD / arrow keys walk (Shift to go faster). Shelves and walls stop you.
 */
export function WalkControls({ ref, start, bounds, blockers, instant, onInteract }: Props) {
  const { camera, gl } = useThree();
  const pos = useRef({ x: start.x, z: start.z });
  const yaw = useRef(start.yaw);
  // Outside, look up a little so the whole shop front and its sign are in view.
  const pitch = useRef(start.z > FRONT_Z ? 0.09 : -0.04);
  const dest = useRef<{ x: number; z: number; yaw?: number } | null>(null);
  const keys = useRef(new Set<string>());
  const interacted = useRef(false);
  const interact = () => {
    if (interacted.current) return;
    interacted.current = true;
    onInteract?.();
  };

  const blocked = (x: number, z: number) =>
    x < bounds.minX + BODY || x > bounds.maxX - BODY || z < bounds.minZ + BODY || z > bounds.maxZ - BODY ||
    blockers.some((r) => x > r.minX - BODY && x < r.maxX + BODY && z > r.minZ - BODY && z < r.maxZ + BODY);

  /** Move by (dx, dz), sliding along whatever is in the way. Returns false if fully stuck. */
  const step = (dx: number, dz: number) => {
    const p = pos.current;
    if (!blocked(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; return true; }
    if (!blocked(p.x + dx, p.z)) { p.x += dx; return true; }
    if (!blocked(p.x, p.z + dz)) { p.z += dz; return true; }
    return false;
  };

  useImperativeHandle(ref, () => ({
    walkTo: (x, z) => {
      interact();
      if (instant) {
        if (!blocked(x, z)) { pos.current = { x, z }; }
        return;
      }
      dest.current = { x, z };
    },
    goTo: (spot) => {
      interact();
      if (instant) {
        pos.current = { x: spot.x, z: spot.z };
        yaw.current = spot.yaw;
        pitch.current = -0.04;
        dest.current = null;
        return;
      }
      dest.current = { x: spot.x, z: spot.z, yaw: spot.yaw };
    },
  }));

  // Drag to look (mouse or finger).
  useEffect(() => {
    const el = gl.domElement;
    let last: { x: number; y: number; id: number } | null = null;
    const down = (e: PointerEvent) => { last = { x: e.clientX, y: e.clientY, id: e.pointerId }; };
    const move = (e: PointerEvent) => {
      if (!last || e.pointerId !== last.id) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY, id: e.pointerId };
      if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
      interact();
      const k = e.pointerType === 'touch' ? 0.006 : 0.0042;
      yaw.current += dx * k;
      pitch.current = Math.max(-0.75, Math.min(0.6, pitch.current + dy * k * 0.8));
      if (dest.current) dest.current.yaw = undefined; // looking around cancels the automatic turn
    };
    const up = (e: PointerEvent) => { if (last?.id === e.pointerId) last = null; };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [gl]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard walking (ignored while typing in a field).
  useEffect(() => {
    const typing = (e: KeyboardEvent) => e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    const down = (e: KeyboardEvent) => {
      if (typing(e) || !(e.code in KEYS || e.code.startsWith('Shift'))) return;
      if (e.code in KEYS) { e.preventDefault(); interact(); dest.current = null; }
      keys.current.add(e.code);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    const blur = () => keys.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1); // a long pause (tab switch) shouldn't throw you across the room
    let fx = 0;
    let fz = 0;
    for (const k of keys.current) { const d = KEYS[k]; if (d) { fx += d[0]; fz += d[1]; } }
    if (fx || fz) {
      const len = Math.hypot(fx, fz);
      const speed = (keys.current.has('ShiftLeft') || keys.current.has('ShiftRight') ? RUN_SPEED : WALK_SPEED) * dt;
      const s = Math.sin(yaw.current);
      const c = Math.cos(yaw.current);
      // Forward is -z when yaw is 0.
      const dx = ((fx * c) - (fz * s)) / len * speed;
      const dz = ((-fx * s) - (fz * c)) / len * speed;
      step(dx, dz);
    } else if (dest.current) {
      const d = dest.current;
      const p = pos.current;
      const dist = Math.hypot(d.x - p.x, d.z - p.z);
      if (d.yaw !== undefined) yaw.current += angleDiff(yaw.current, d.yaw) * Math.min(1, dt * 4);
      if (dist < 0.04) {
        if (d.yaw === undefined || Math.abs(angleDiff(yaw.current, d.yaw)) < 0.01) dest.current = null;
      } else {
        const move = Math.min(dist, GLIDE_SPEED * dt * Math.min(1, dist / 0.6 + 0.35));
        if (!step(((d.x - p.x) / dist) * move, ((d.z - p.z) / dist) * move)) dest.current = null;
        // Turn to face where we're walking when no direction was asked for.
        if (d.yaw === undefined && dist > 0.8) {
          const heading = Math.atan2(-(d.x - p.x), -(d.z - p.z));
          yaw.current += angleDiff(yaw.current, heading) * Math.min(1, dt * 3);
        }
      }
      if (d.yaw !== undefined) pitch.current += (-0.04 - pitch.current) * Math.min(1, dt * 4);
    }
    // A gentle head bob while moving.
    const moving = !!(fx || fz || dest.current);
    const bob = moving && !instant ? Math.sin(performance.now() / 160) * 0.012 : 0;
    camera.position.set(pos.current.x, EYE_HEIGHT + bob, pos.current.z);
    camera.rotation.set(pitch.current, yaw.current, 0, 'YXZ');
  });

  return null;
}
