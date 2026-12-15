import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { MutableRefObject, Ref, useEffect, useMemo, useRef } from 'react';
import { Material, MathUtils, Mesh, PerspectiveCamera, Texture, Vector3 } from 'three';
import type { Hall, StoreTable } from './loadHall';
import { Rect, Spot, WalkApi, WalkControls } from './WalkControls';

export interface Pin {
  pos: Vector3;
  el: HTMLElement | null;
  /** Real-world width in metres: the marker is told its on-screen size as --pw. */
  width: number;
}
export type Pins = Map<string, Pin>;

interface Props {
  hall: Hall;
  quality: 'high' | 'low';
  instant: boolean;
  walk: Ref<WalkApi>;
  pins: MutableRefObject<Pins>;
  onInteract: () => void;
  onReady: () => void;
  /** The table you're standing at (null when none), for the "See …" button. */
  onNearTable?: (table: StoreTable | null) => void;
  joystick?: MutableRefObject<{ x: number; y: number }>;
}

/** How close (metres from a table's centre) counts as "at" it; the round Gifting display is bigger. */
const NEAR = 3.1;
const NEAR_ROUND = 4.6;

/** Cards further away than this are hidden: you're not browsing them from across the hall. */
const SHOW_WITHIN = 6.5;
/** The camera's vertical view on wide screens (as set on the Canvas). */
const BASE_FOV = 62;
/**
 * Held upright, a phone is tall and thin: at the same vertical view you'd see only a ~30° slice of the
 * store. Widen the view until about this much shows across, up to a limit past which the edges stretch.
 */
const UPRIGHT_ACROSS = 60;
const MAX_FOV = 88;
const projected = new Vector3();
const toPin = new Vector3();
const forward = new Vector3();

/**
 * The hall: the Blender-built greenhouse lit by its own sky and a low golden sun with soft shadows.
 * Click the floor to walk there, a signpost board to go to its section. Product cards (DOM) follow
 * their shelf spots and scale with distance.
 */
export function HallScene({ hall, quality, instant, walk, pins, onInteract, onReady, onNearTable, joystick }: Props) {
  const { scene: threeScene, camera, size, gl } = useThree();
  const high = quality === 'high';
  const { data } = hall;

  useEffect(() => {
    threeScene.environment = hall.sky;
    threeScene.background = hall.sky;
    // A soft sky light inside; the view out through the glass a little dimmer than the shop.
    threeScene.environmentIntensity = 0.55;
    // Baked store: shown like Blender shows it (AgX, exposure −0.1; see Hall3DPage), sky at its real brightness.
    threeScene.backgroundIntensity = data.lightmap ? 0.9 : 0.6;
    gl.toneMappingExposure = data.lightmap ? 0.93 : 0.95;
    return () => {
      threeScene.environment = null;
      threeScene.background = null;
    };
  }, [threeScene, hall.sky, gl, data.lightmap]);

  useEffect(() => {
    const cam = camera as PerspectiveCamera;
    const aspect = size.width / size.height;
    const forAcross = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(UPRIGHT_ACROSS / 2)) / aspect));
    cam.fov = MathUtils.clamp(forAcross, BASE_FOV, MAX_FOV);
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  // Floors, tables and signs are seen at a slant: anisotropic filtering keeps their pictures crisp
  // instead of smearing them a few metres away.
  useEffect(() => {
    const level = Math.min(gl.capabilities.getMaxAnisotropy(), high ? 8 : 4);
    const done = new Set<Texture>();
    hall.scene.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        for (const v of Object.values(m as Material & Record<string, unknown>)) {
          const t = v as Texture | null;
          if (t?.isTexture && !done.has(t)) {
            done.add(t);
            t.anisotropy = level;
            t.needsUpdate = true;
          }
        }
      }
    });
  }, [hall.scene, gl, high]);

  const groundAt = useMemo(() => {
    const st = data.steps;
    if (!st) return undefined;
    return (_x: number, z: number) => (z <= st.from ? 0 : z >= st.to ? -st.drop : (-st.drop * (z - st.from)) / (st.to - st.from));
  }, [data.steps]);
  const start: Spot = { x: data.spawn.position[0], z: data.spawn.position[2], yaw: data.spawn.yaw };
  const bounds: Rect = { minX: data.bounds[0], minZ: data.bounds[1], maxX: data.bounds[2], maxZ: data.bounds[3] };
  const blockers: Rect[] = useMemo(
    () => data.colliders.map(([minX, minZ, maxX, maxZ]) => ({ minX, minZ, maxX, maxZ })),
    [data.colliders],
  );

  const frames = useRef(0);
  const nearSlug = useRef<string | null>(null);
  const sinceCheck = useRef(0);
  useFrame((_, dt) => {
    if (frames.current++ === 2) onReady();
    // A few times a second: which table are you at? Measured from where a shopper stands in front of each
    // (tables stand close in a column, so the nearest *centre* can be the one behind you).
    sinceCheck.current += dt;
    if (onNearTable && data.tables && sinceCheck.current > 0.2) {
      sinceCheck.current = 0;
      let best: StoreTable | null = null;
      let bestD = Infinity;
      for (const t of data.tables) {
        const round = t.slug === 'gifting';
        const at = round ? t.center : t.front;
        const d = Math.hypot(camera.position.x - at[0], camera.position.z - at[2]);
        const reach = round ? NEAR_ROUND : NEAR;
        if (d < reach && d < bestD) { best = t; bestD = d; }
      }
      if ((best?.slug ?? null) !== nearSlug.current) {
        nearSlug.current = best?.slug ?? null;
        onNearTable(best);
      }
    }
    const cam = camera as PerspectiveCamera;
    cam.getWorldDirection(forward);
    const pxPerMetreAt1m = size.height / 2 / Math.tan(MathUtils.degToRad(cam.fov) / 2);
    for (const pin of pins.current.values()) {
      const el = pin.el;
      if (!el) continue;
      toPin.copy(pin.pos).sub(cam.position);
      const dist = toPin.length();
      if (dist > SHOW_WITHIN || toPin.dot(forward) < 0.25 * dist) {
        el.style.visibility = 'hidden';
        continue;
      }
      projected.copy(pin.pos).project(cam);
      const x = ((projected.x + 1) / 2) * size.width;
      const y = ((1 - projected.y) / 2) * size.height;
      el.style.visibility = 'visible';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.setProperty('--pw', `${((pin.width * pxPerMetreAt1m) / dist).toFixed(1)}px`);
      el.style.zIndex = String(1000 - Math.round(dist * 10)); // nearer cards on top
    }
  });

  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return; // a drag to look around
    if (e.point.y < 0.3) {
      e.stopPropagation();
      (walk as MutableRefObject<WalkApi | null>).current?.walkTo(e.point.x, e.point.z);
    }
  };

  return (
    <>
      <hemisphereLight args={['#ffe6c4', '#4a3a28', 0.45]} />
      {data.lightmap ? (
        // Floor, tables and street carry Blender's baked light and shadows. This sun only lights the plants
        // and props, from where Blender's golden-hour sun stands (low, front-left), so they match the baked shadows.
        <directionalLight position={[-32, 14, 20]} intensity={2.6} color="#ffcf94" />
      ) : (
        <directionalLight
          position={[-24, 20, 22]}  // low golden sun from the front-left: shadows fall into the shop, not across the street
          intensity={3.4}
          color="#ffc98a"
          castShadow={high}
          shadow-bias={-0.0004}
          shadow-normalBias={0.03}
          shadow-mapSize={[4096, 4096]}
          shadow-camera-left={-30}
          shadow-camera-right={30}
          shadow-camera-top={30}
          shadow-camera-bottom={-30}
          shadow-camera-near={1}
          shadow-camera-far={110}
        />
      )}
      <primitive object={hall.scene} onClick={click} />
      <WalkControls ref={walk} start={start} bounds={bounds} blockers={blockers} instant={instant} onInteract={onInteract} joystick={joystick} groundAt={groundAt} />
    </>
  );
}
