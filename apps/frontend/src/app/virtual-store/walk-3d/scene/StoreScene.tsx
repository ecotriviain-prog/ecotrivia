import type { Product } from '@ecotrivia/shared-utility';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { Ref, useMemo, useState } from 'react';
import { Object3D } from 'three';
import { Aisle, StoreAisle } from './Aisle';
import { Exterior, SUN } from './Exterior';
import { Interior } from './Interior';
import {
  AISLE_LENGTH, aisleCenterX, blockers as findBlockers, FRONT_Z, Quality, ROOM_HEIGHT, shelfCenterZ, shopBounds, Spot,
  STREET_END_Z, walkBounds,
} from './layout';
import { WalkApi, WalkControls } from './WalkControls';

interface Props {
  aisles: StoreAisle[];
  quality: Quality;
  start: Spot;
  instant: boolean;
  walk: Ref<WalkApi>;
  onWalkTo: (x: number, z: number) => void;
  onSelect: (product: Product) => void;
  onInteract: () => void;
}

/**
 * Everything inside the canvas: a sunny street outside a modern glass-fronted shop, and the shop
 * floor inside. Realism comes from sunlight with soft shadows, image-based light (warm light strips
 * and open sky reflected in every surface), contact shadows and a faintly reflective floor.
 */
export function StoreScene({ aisles, quality, start, instant, walk, onWalkTo, onSelect, onInteract }: Props) {
  const count = aisles.length;
  const shop = useMemo(() => shopBounds(count), [count]);
  const bounds = useMemo(() => walkBounds(count), [count]);
  const blockers = useMemo(() => findBlockers(count), [count]);
  const high = quality === 'high';
  // What the sun aims at must be in the scene for its shadows to land in the right place.
  const [sunTarget] = useState(() => new Object3D());

  const groundClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return; // a drag, not a tap
    onWalkTo(e.point.x, e.point.z);
  };

  // The sun's shadow box covers the shop and the street in front of it.
  const shadowHalfW = shop.width / 2 + 8;
  const shadowZ = (shop.minZ + STREET_END_Z) / 2;
  const shadowHalfD = (STREET_END_Z - shop.minZ) / 2 + 2;

  return (
    <>
      <fog attach="fog" args={['#dfe3e2', 45, 140]} />

      <primitive object={sunTarget} position={[0, 0, shadowZ]} />
      <hemisphereLight args={['#dce9f5', '#8a8274', 0.55]} />
      <directionalLight
        position={[SUN[0] * 0.3, SUN[1] * 0.3, shadowZ + SUN[2] * 0.3]}
        target={sunTarget}
        intensity={2.1}
        color="#fff1dc"
        castShadow={high}
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-camera-left={-shadowHalfW}
        shadow-camera-right={shadowHalfW}
        shadow-camera-top={shadowHalfD}
        shadow-camera-bottom={-shadowHalfD}
        shadow-camera-near={1}
        shadow-camera-far={120}
      />

      {/* Light from an imagined room: warm strips overhead and open sky in front. No downloads. */}
      <Environment resolution={256} frames={1} environmentIntensity={0.9}>
        <color attach="background" args={['#4a4741']} />
        {Array.from({ length: count }, (_, i) => (
          <Lightformer
            key={i}
            form="rect"
            intensity={2}
            color="#fff3df"
            position={[aisleCenterX(i, count), ROOM_HEIGHT, shelfCenterZ]}
            rotation-x={Math.PI / 2}
            scale={[0.6, AISLE_LENGTH + 1, 1]}
          />
        ))}
        <Lightformer form="rect" intensity={1.8} color="#e8f1fb" position={[0, 8, FRONT_Z + 20]} scale={[80, 14, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#fff6e6" position={[0, 30, 0]} rotation-x={Math.PI / 2} scale={[80, 80, 1]} />
      </Environment>

      <Exterior count={count} onGroundClick={groundClick} />
      <Interior count={count} quality={quality} onFloorClick={groundClick} />
      {aisles.map((a, i) => (
        <Aisle key={a.category.id} aisle={a} index={i} count={count} onSelect={onSelect} />
      ))}

      {/* Soft shadows where things meet the shop floor (drawn once). */}
      <ContactShadows
        position={[0, 0.004, shop.centerZ]}
        scale={[shop.width, shop.depth]}
        resolution={high ? 1024 : 512}
        blur={2.6}
        far={2.4}
        opacity={0.5}
        frames={1}
      />

      <WalkControls ref={walk} start={start} bounds={bounds} blockers={blockers} instant={instant} onInteract={onInteract} />
    </>
  );
}
