import { MeshReflectorMaterial } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { BRAND_NAME } from '@/components/brand-logo';
import {
  AISLE_LENGTH, AISLES_FRONT_Z, aisleCenterX, COUNTER, DISPLAY_TABLE, FRONT_Z, Quality, ROOM_HEIGHT, shopBounds, shelfCenterZ,
} from './layout';
import { PottedPlant } from './Plants';
import { concreteTexture, foliageTexture, oakTexture, shopSignTexture } from './textures';

const WALL = '#f4f2ee';
const CEILING = '#f1eee8';
const LIGHT = '#fff6e8';
const OAK = '#c9a47a';
const BLACK = '#1b1d1c';

interface Props {
  count: number;
  quality: Quality;
  onFloorClick: (e: ThreeEvent<MouseEvent>) => void;
}

const LightBar = ({ position, size }: { position: [number, number, number]; size: [number, number, number] }) => (
  <mesh position={position}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={LIGHT} emissive={LIGHT} emissiveIntensity={2.2} toneMapped={false} />
  </mesh>
);

/**
 * Inside the shop: light polished concrete, white walls and ceiling with linear lights, a living
 * green wall under the glowing brand sign at the back, an oak display table of plants and the counter.
 */
export function Interior({ count, quality, onFloorClick }: Props) {
  const b = shopBounds(count);
  const floorMap = useMemo(() => concreteTexture([b.width / 5, b.depth / 5]), [b.width, b.depth]);
  const greenWall = useMemo(() => foliageTexture(), []);
  const sign = useMemo(() => shopSignTexture(BRAND_NAME, 'Grow something good'), []);
  const oak = useMemo(() => oakTexture(), []);
  useEffect(() => () => { floorMap.dispose(); sign.dispose(); }, [floorMap, sign]);
  const frontAreaZ = (AISLES_FRONT_Z + FRONT_Z) / 2;

  return (
    <group>
      {/* Floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, b.centerZ]} receiveShadow onClick={onFloorClick}>
        <planeGeometry args={[b.width, b.depth]} />
        {quality === 'high' ? (
          <MeshReflectorMaterial
            map={floorMap}
            resolution={1024}
            blur={[500, 140]}
            mixBlur={1}
            mixStrength={0.5}
            mirror={0.3}
            roughness={0.75}
            depthScale={0.6}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.3}
            metalness={0.05}
            color="#ffffff"
          />
        ) : (
          <meshStandardMaterial map={floorMap} roughness={0.5} metalness={0.02} />
        )}
      </mesh>

      {/* Back and side walls (inside faces), with a black skirting */}
      {[
        { p: [0, ROOM_HEIGHT / 2, b.minZ] as const, r: 0, w: b.width },
        { p: [b.minX + 0.01, ROOM_HEIGHT / 2, b.centerZ] as const, r: Math.PI / 2, w: b.depth },
        { p: [b.maxX - 0.01, ROOM_HEIGHT / 2, b.centerZ] as const, r: -Math.PI / 2, w: b.depth },
      ].map((wall, i) => (
        <group key={i} position={wall.p} rotation-y={wall.r}>
          <mesh receiveShadow>
            <planeGeometry args={[wall.w, ROOM_HEIGHT]} />
            <meshStandardMaterial color={WALL} roughness={0.92} />
          </mesh>
          <mesh position={[0, -ROOM_HEIGHT / 2 + 0.05, 0.01]}>
            <boxGeometry args={[wall.w, 0.1, 0.02]} />
            <meshStandardMaterial color={BLACK} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Living green wall with the glowing brand sign, framed in oak */}
      <group position={[0, 0, b.minZ + 0.06]}>
        <mesh position={[0, 2.05, 0.02]} receiveShadow>
          <planeGeometry args={[11, 3.3]} />
          <meshStandardMaterial map={greenWall} roughness={1} />
        </mesh>
        {[[0, 3.73, 11.3, 0.12], [0, 0.37, 11.3, 0.12], [-5.6, 2.05, 0.12, 3.5], [5.6, 2.05, 0.12, 3.5]].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.06]} castShadow>
            <boxGeometry args={[w, h, 0.12]} />
            <meshStandardMaterial map={oak} color="#e0c29c" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 2.15, 0.1]}>
          <planeGeometry args={[7.6, 1.9]} />
          <meshStandardMaterial map={sign} transparent emissive="#fff3dc" emissiveMap={sign} emissiveIntensity={1} toneMapped={false} />
        </mesh>
      </group>

      {/* Ceiling and linear lights */}
      <mesh rotation-x={Math.PI / 2} position={[0, ROOM_HEIGHT, b.centerZ]}>
        <planeGeometry args={[b.width, b.depth]} />
        <meshStandardMaterial color={CEILING} emissive={CEILING} emissiveIntensity={0.35} roughness={1} />
      </mesh>
      {Array.from({ length: count }, (_, i) => (
        <LightBar key={i} position={[aisleCenterX(i, count), ROOM_HEIGHT - 0.03, shelfCenterZ]} size={[0.1, 0.04, AISLE_LENGTH + 1]} />
      ))}
      {[-1, 0, 1].map((k) => (
        <LightBar key={`f${k}`} position={[0, ROOM_HEIGHT - 0.03, frontAreaZ + k * 2.4]} size={[b.width - 3, 0.04, 0.1]} />
      ))}

      {/* Display table: two oak tiers of plants */}
      <group position={[DISPLAY_TABLE.x, 0, DISPLAY_TABLE.z]}>
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[DISPLAY_TABLE.radius, DISPLAY_TABLE.radius, 0.08, 48]} />
          <meshStandardMaterial map={oak} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.45, 0.4, 32]} />
          <meshStandardMaterial color={BLACK} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.55, 0.55, 0.06, 40]} />
          <meshStandardMaterial map={oak} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.4, 16]} />
          <meshStandardMaterial color={BLACK} roughness={0.5} />
        </mesh>
        <PottedPlant position={[0, 0.83, 0]} size={0.7} pot="white" seed={3} />
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2 + 0.3;
          return (
            <PottedPlant
              key={i}
              position={[Math.cos(a) * 0.8, 0.44, Math.sin(a) * 0.8]}
              size={0.38 + (i % 2) * 0.08}
              pot={(['terracotta', 'white', 'black'] as const)[i % 3]}
              seed={10 + i}
            />
          );
        })}
      </group>

      {/* Counter: oak front, white top, a screen and a plant */}
      <group position={[COUNTER.x, 0, COUNTER.z]}>
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[COUNTER.width, 1, COUNTER.depth]} />
          <meshStandardMaterial map={oak} roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[COUNTER.width + 0.08, 0.05, COUNTER.depth + 0.08]} />
          <meshStandardMaterial color="#f5f3ef" roughness={0.25} />
        </mesh>
        <mesh position={[0.6, 1.25, -0.1]} rotation-y={Math.PI} rotation-x={-0.2} castShadow>
          <boxGeometry args={[0.45, 0.3, 0.03]} />
          <meshStandardMaterial color={BLACK} roughness={0.3} metalness={0.4} />
        </mesh>
        <PottedPlant position={[-1.1, 1.045, 0]} size={0.45} pot="black" seed={21} />
      </group>

      {/* Tall plants in the front corners */}
      {[-1, 1].map((s) => (
        <PottedPlant key={s} position={[s * (b.maxX - 1), 0, FRONT_Z - 1]} size={1.5} pot="black" seed={40 + s} />
      ))}
    </group>
  );
}
