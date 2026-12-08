import { MutableRefObject, RefObject, useEffect } from 'react';
import { MathUtils } from 'three';
import { MAX_FOV, MIN_FOV, View } from './PanoramaScene';

/**
 * Looking around: drag (mouse or finger) turns the view and a flick keeps it turning briefly;
 * pinch or the mouse wheel zooms; arrow keys turn, + / − zoom. The drag follows the finger:
 * a point under it stays under it.
 */
export function useTourControls(stage: RefObject<HTMLElement | null>, view: MutableRefObject<View>, onInteract: () => void) {
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch: { dist: number; fov: number } | null = null;
    let last = { t: 0, yaw: 0, pitch: 0 };

    // Degrees turned per pixel dragged, from the current zoom and screen height.
    const perPixel = () => view.current.fov / el.clientHeight;
    const distance = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    const down = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      view.current.dragging = true;
      view.current.spinYaw = view.current.spinPitch = 0;
      last = { t: performance.now(), yaw: view.current.yaw, pitch: view.current.pitch };
      if (pointers.size === 2) pinch = { dist: distance(), fov: view.current.fov };
    };
    const move = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pointers.size === 2) {
        view.current.fov = MathUtils.clamp((pinch.fov * pinch.dist) / Math.max(distance(), 1), MIN_FOV, MAX_FOV);
        onInteract();
        return;
      }
      if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
      onInteract();
      const k = perPixel();
      view.current.yaw += dx * k;
      view.current.pitch += dy * k;
      // Remember the speed for the flick.
      const now = performance.now();
      const dt = (now - last.t) / 1000;
      if (dt > 0.016) {
        view.current.spinYaw = (view.current.yaw - last.yaw) / dt;
        view.current.spinPitch = (view.current.pitch - last.pitch) / dt;
        last = { t: now, yaw: view.current.yaw, pitch: view.current.pitch };
      }
    };
    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (pointers.size === 0) {
        view.current.dragging = false;
        // A drag that stopped before letting go shouldn't spin.
        if (performance.now() - last.t > 120) view.current.spinYaw = view.current.spinPitch = 0;
      }
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      view.current.fov = MathUtils.clamp(view.current.fov + e.deltaY * 0.04, MIN_FOV, MAX_FOV);
      onInteract();
    };
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const v = view.current;
      const turn: Record<string, () => void> = {
        ArrowLeft: () => (v.yaw += 8), ArrowRight: () => (v.yaw -= 8),
        ArrowUp: () => (v.pitch += 6), ArrowDown: () => (v.pitch -= 6),
        '+': () => (v.fov = Math.max(MIN_FOV, v.fov - 8)), '=': () => (v.fov = Math.max(MIN_FOV, v.fov - 8)),
        '-': () => (v.fov = Math.min(MAX_FOV, v.fov + 8)),
      };
      if (!turn[e.key]) return;
      e.preventDefault();
      turn[e.key]();
      onInteract();
    };

    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', key);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', key);
    };
  }, [stage, view, onInteract]);
}
