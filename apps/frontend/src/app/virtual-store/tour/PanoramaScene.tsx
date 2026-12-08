import { useFrame, useThree } from '@react-three/fiber';
import { MutableRefObject, useEffect, useMemo } from 'react';
import { BackSide, BufferGeometry, CylinderGeometry, MathUtils, PerspectiveCamera, SphereGeometry, Texture, Vector3 } from 'three';
import type { WideImage } from './zones';

/** Where the viewer looks, in degrees, plus the spin left over from a flick. */
export interface View {
  yaw: number;
  pitch: number;
  fov: number;
  spinYaw: number;
  spinPitch: number;
  dragging: boolean;
}

export interface Pin {
  dir: Vector3;
  el: HTMLElement | null;
  /** Angular size (radians across, up): the marker is told its size in pixels as --pw / --ph. */
  size?: [number, number];
}
export type Pins = Map<string, Pin>;

export const MIN_FOV = 35;
export const MAX_FOV = 90;
export const MAX_PITCH = 80;

/** The direction for a yaw / pitch (yaw 0 = the panorama's centre, + to the left). */
export function direction(yaw: number, pitch: number) {
  const y = MathUtils.degToRad(yaw);
  const p = MathUtils.degToRad(pitch);
  return new Vector3(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
}

interface Props {
  texture: Texture;
  /** A wide picture on a curved wall instead of a full 360° sphere. */
  wide?: WideImage;
  view: MutableRefObject<View>;
  pins: MutableRefObject<Pins>;
}

const forward = new Vector3();
const projected = new Vector3();

/**
 * The panorama on the inside of a big sphere, a camera at its centre turned by `view`,
 * and the pinned DOM markers (arrows, product dots) moved to where their direction lands on screen.
 */
export function PanoramaScene({ texture, wide, view, pins }: Props) {
  const { camera, size } = useThree();
  // 360°: an inside-out sphere. Wide picture: a slice of cylinder centred straight ahead.
  const geometry = useMemo((): BufferGeometry => {
    if (wide) {
      const span = MathUtils.degToRad(wide.span);
      return new CylinderGeometry(WALL_RADIUS, WALL_RADIUS, (WALL_RADIUS * span) / wide.aspect, 96, 1, true, Math.PI - span / 2, span);
    }
    const g = new SphereGeometry(100, 96, 48);
    g.scale(-1, 1, 1);
    return g;
  }, [wide]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const v = view.current;
    if (!v.dragging) {
      // A flick keeps turning for a moment, then settles.
      v.yaw += v.spinYaw * dt;
      v.pitch += v.spinPitch * dt;
      const decay = Math.pow(0.02, dt);
      v.spinYaw *= decay;
      v.spinPitch *= decay;
    }
    v.pitch = MathUtils.clamp(v.pitch, -MAX_PITCH, MAX_PITCH);
    if (wide) keepInsidePicture(v, wide, size.width / size.height);
    const cam = camera as PerspectiveCamera;
    if (Math.abs(cam.fov - v.fov) > 0.01) {
      // Zoom eases in; but never show past a wide picture's edges, not even for a frame.
      cam.fov = wide && cam.fov > v.fov ? v.fov : cam.fov + (v.fov - cam.fov) * Math.min(1, dt * 10);
      cam.updateProjectionMatrix();
    }
    cam.rotation.set(MathUtils.degToRad(v.pitch), MathUtils.degToRad(v.yaw), 0, 'YXZ');
    cam.updateMatrixWorld();

    cam.getWorldDirection(forward);
    const pixelsPerRadian = size.height / 2 / Math.tan(MathUtils.degToRad(cam.fov) / 2);
    for (const pin of pins.current.values()) {
      const el = pin.el;
      if (!el) continue;
      // Hide markers behind you or right at the edge of view.
      if (pin.dir.dot(forward) < 0.15) {
        el.style.visibility = 'hidden';
        continue;
      }
      projected.copy(pin.dir).multiplyScalar(50).project(cam);
      const x = ((projected.x + 1) / 2) * size.width;
      const y = ((1 - projected.y) / 2) * size.height;
      el.style.visibility = 'visible';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (pin.size) {
        el.style.setProperty('--pw', `${(pin.size[0] * pixelsPerRadian).toFixed(1)}px`);
        el.style.setProperty('--ph', `${(pin.size[1] * pixelsPerRadian).toFixed(1)}px`);
      }
    }
  });

  return wide ? (
    <mesh geometry={geometry}>
      <meshBasicMaterial map={texture} side={BackSide} toneMapped={false} />
    </mesh>
  ) : (
    <mesh geometry={geometry} rotation-y={-Math.PI / 2}>
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

export const WALL_RADIUS = 10;

/**
 * On a wide picture, never show past its edges: zoom out no further than the picture allows,
 * and keep the view's edges within it as you pan.
 */
function keepInsidePicture(v: View, img: WideImage, screenAspect: number) {
  const halfSpan = img.span / 2;
  const halfHeight = MathUtils.radToDeg(Math.atan(MathUtils.degToRad(img.span) / img.aspect / 2));
  const fovForHeight = halfHeight * 2;
  const fovForWidth = 2 * MathUtils.radToDeg(Math.atan(Math.tan(MathUtils.degToRad(halfSpan)) / screenAspect));
  v.fov = Math.min(v.fov, fovForHeight, fovForWidth);
  const halfFov = v.fov / 2;
  const halfFovX = MathUtils.radToDeg(Math.atan(Math.tan(MathUtils.degToRad(halfFov)) * screenAspect));
  const yawRoom = Math.max(0, halfSpan - halfFovX);
  const pitchRoom = Math.max(0, halfHeight - halfFov);
  if (Math.abs(v.yaw) > yawRoom) { v.yaw = Math.sign(v.yaw) * yawRoom; v.spinYaw = 0; }
  if (Math.abs(v.pitch) > pitchRoom) { v.pitch = Math.sign(v.pitch) * pitchRoom; v.spinPitch = 0; }
}
