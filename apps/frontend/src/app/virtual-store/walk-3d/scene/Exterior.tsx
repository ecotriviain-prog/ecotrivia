import { Sky } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { DoubleSide, Group } from 'three';
import { BRAND_NAME } from '@/components/brand-logo';
import {
  BUILDING_HEIGHT, DOOR_WIDTH, FRONT_Z, ROAD_DEPTH, SIDEWALK_DEPTH, STREET_END_Z, shopBounds,
} from './layout';
import { BoxwoodBall, Grass } from './Plants';
import { asphaltTexture, doorDecalTexture, foliageTexture, paverTexture, shopSignTexture } from './textures';

export const SUN: [number, number, number] = [-40, 34, 70];

const CHARCOAL = '#262a28';
const FRAME = '#151716';
const RENDER = '#efede8';
const OAK = '#b98a5c';
const GLASS_HEIGHT = 3.8;
const DOOR_HEIGHT = 3.0;

/** Tinted, reflective shop glass (cheap: no refraction, reflections come from the environment). */
function Glass({ width, height, position }: { width: number; height: number; position: [number, number, number] }) {
  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial color="#c6dad6" transparent opacity={0.2} roughness={0.04} metalness={0.35} envMapIntensity={1.6} side={DoubleSide} depthWrite={false} />
    </mesh>
  );
}

const Bar = ({ args, position }: { args: [number, number, number]; position: [number, number, number] }) => (
  <mesh position={position} castShadow>
    <boxGeometry args={args} />
    <meshStandardMaterial color={FRAME} roughness={0.45} metalness={0.5} />
  </mesh>
);

/** Two glass panels that slide apart as you walk up to them. */
function SlidingDoors() {
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const open = useRef(0);
  useFrame(({ camera }, dt) => {
    const near = Math.hypot(camera.position.x, camera.position.z - FRONT_Z) < 5.5;
    open.current += ((near ? 1 : 0) - open.current) * Math.min(1, dt * 3.5);
    const shift = open.current * (DOOR_WIDTH / 2 - 0.05);
    if (left.current) left.current.position.x = -DOOR_WIDTH / 4 - shift;
    if (right.current) right.current.position.x = DOOR_WIDTH / 4 + shift;
  });
  const panel = (
    <>
      <Glass width={DOOR_WIDTH / 2 - 0.06} height={DOOR_HEIGHT - 0.06} position={[0, DOOR_HEIGHT / 2, 0]} />
      <Bar args={[DOOR_WIDTH / 2, 0.06, 0.06]} position={[0, DOOR_HEIGHT - 0.03, 0]} />
      <Bar args={[DOOR_WIDTH / 2, 0.08, 0.06]} position={[0, 0.04, 0]} />
      <Bar args={[0.05, DOOR_HEIGHT, 0.06]} position={[-DOOR_WIDTH / 4 + 0.025, DOOR_HEIGHT / 2, 0]} />
      <Bar args={[0.05, DOOR_HEIGHT, 0.06]} position={[DOOR_WIDTH / 4 - 0.025, DOOR_HEIGHT / 2, 0]} />
    </>
  );
  return (
    <group position={[0, 0, FRONT_Z + 0.05]}>
      <group ref={left} position={[-DOOR_WIDTH / 4, 0, 0]}>{panel}</group>
      <group ref={right} position={[DOOR_WIDTH / 4, 0, 0.04]}>{panel}</group>
    </group>
  );
}

function StreetLamp({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.6, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 5.2, 12]} />
        <meshStandardMaterial color={FRAME} roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, 5.15, 0.45]} castShadow>
        <boxGeometry args={[0.16, 0.1, 1.1]} />
        <meshStandardMaterial color={FRAME} roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, 5.08, 0.85]}>
        <boxGeometry args={[0.12, 0.03, 0.4]} />
        <meshStandardMaterial color="#fff4dc" emissive="#fff4dc" emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** A street tree: slim trunk and a broad, leafy crown. */
function StreetTree({ position, seed }: { position: [number, number, number]; seed: number }) {
  const h = 3.2 + (seed % 3) * 0.5;
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.16, h, 10]} />
        <meshStandardMaterial color="#5b4636" roughness={0.9} />
      </mesh>
      <BoxwoodBall position={[0, h + 0.9, 0]} radius={1.5} />
      <BoxwoodBall position={[0.7, h + 0.4, 0.3]} radius={1} />
      <BoxwoodBall position={[-0.6, h + 0.5, -0.3]} radius={1.05} />
      {/* Tree grate */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, 0]}>
        <planeGeometry args={[1.2, 1.2]} />
        <meshStandardMaterial color="#2b2b2a" roughness={0.7} metalness={0.4} />
      </mesh>
    </group>
  );
}

interface Props {
  count: number;
  onGroundClick: (e: ThreeEvent<MouseEvent>) => void;
}

/**
 * The street outside and the shop front: sky, road, pavement, and a modern glass storefront —
 * charcoal sign band with glowing letters, oak-slat pilasters, a canopy over sliding doors,
 * planters with clipped box balls, and street lamps.
 */
export function Exterior({ count, onGroundClick }: Props) {
  const shop = shopBounds(count);
  const half = shop.maxX;
  const sidewalkZ = FRONT_Z + SIDEWALK_DEPTH / 2;
  const roadZ = FRONT_Z + SIDEWALK_DEPTH + ROAD_DEPTH / 2;
  const groundW = shop.width + 60;

  const road = useMemo(() => asphaltTexture([groundW / 6, ROAD_DEPTH / 6]), [groundW]);
  const pavement = useMemo(() => paverTexture([groundW / 3, SIDEWALK_DEPTH / 3]), [groundW]);
  const farPavement = useMemo(() => paverTexture([groundW / 3, (STREET_END_Z - FRONT_Z - SIDEWALK_DEPTH - ROAD_DEPTH) / 3]), [groundW]);
  const sign = useMemo(() => shopSignTexture(BRAND_NAME, 'Plants · Seeds · Pots · Garden care'), []);
  const decal = useMemo(() => doorDecalTexture(), []);
  const hedge = useMemo(() => foliageTexture(), []);
  useEffect(() => () => { road.dispose(); pavement.dispose(); farPavement.dispose(); sign.dispose(); decal.dispose(); }, [road, pavement, farPavement, sign, decal]);

  // Glass panes either side of the doors, split by black mullions about every 2.2 m.
  const panes = useMemo(() => {
    const list: { x: number; w: number }[] = [];
    for (const side of [-1, 1]) {
      const from = DOOR_WIDTH / 2 + 0.1;
      const to = half - 1.4;
      const n = Math.max(1, Math.round((to - from) / 2.2));
      const w = (to - from) / n;
      for (let i = 0; i < n; i++) list.push({ x: side * (from + w * (i + 0.5)), w });
    }
    return list;
  }, [half]);

  return (
    <group>
      <Sky sunPosition={SUN} turbidity={5} rayleigh={1.2} mieCoefficient={0.004} mieDirectionalG={0.85} distance={4000} />

      {/* Ground: pavement, curb, road with markings, far pavement and a hedge */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, sidewalkZ]} receiveShadow onClick={onGroundClick}>
        <planeGeometry args={[groundW, SIDEWALK_DEPTH]} />
        <meshStandardMaterial map={pavement} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.07, FRONT_Z + SIDEWALK_DEPTH]} receiveShadow castShadow>
        <boxGeometry args={[groundW, 0.14, 0.25]} />
        <meshStandardMaterial color="#b9b5ad" roughness={0.8} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, roadZ]} receiveShadow onClick={onGroundClick}>
        <planeGeometry args={[groundW, ROAD_DEPTH]} />
        <meshStandardMaterial map={road} roughness={0.92} />
      </mesh>
      {Array.from({ length: Math.ceil(groundW / 6) }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[-groundW / 2 + i * 6 + 1.5, -0.005, roadZ]}>
          <planeGeometry args={[3, 0.15]} />
          <meshStandardMaterial color="#e8e4d8" roughness={0.7} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} rotation-x={-Math.PI / 2} position={[0, -0.005, roadZ + s * (ROAD_DEPTH / 2 - 0.5)]}>
          <planeGeometry args={[groundW, 0.12]} />
          <meshStandardMaterial color="#e8e4d8" roughness={0.7} />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, (FRONT_Z + SIDEWALK_DEPTH + ROAD_DEPTH + STREET_END_Z) / 2]} receiveShadow onClick={onGroundClick}>
        <planeGeometry args={[groundW, STREET_END_Z - FRONT_Z - SIDEWALK_DEPTH - ROAD_DEPTH]} />
        <meshStandardMaterial map={farPavement} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.6, STREET_END_Z + 0.4]} castShadow>
        <boxGeometry args={[groundW, 1.2, 0.9]} />
        <meshStandardMaterial map={hedge} roughness={1} />
      </mesh>
      {/* Land around the building */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#a9ad98" roughness={1} />
      </mesh>

      {/* Building shell: side walls and roof seen from outside */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (half + 0.15), BUILDING_HEIGHT / 2, shop.centerZ]} rotation-y={s * Math.PI / 2} castShadow receiveShadow>
          <planeGeometry args={[shop.depth, BUILDING_HEIGHT]} />
          <meshStandardMaterial color={RENDER} roughness={0.95} side={DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0, BUILDING_HEIGHT, shop.centerZ]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[shop.width + 0.3, shop.depth]} />
        <meshStandardMaterial color="#d8d5cf" roughness={1} />
      </mesh>

      {/* Shop front */}
      <group>
        {/* Sign band */}
        <mesh position={[0, (GLASS_HEIGHT + BUILDING_HEIGHT) / 2, FRONT_Z + 0.15]} castShadow receiveShadow>
          <boxGeometry args={[shop.width + 0.3, BUILDING_HEIGHT - GLASS_HEIGHT, 0.3]} />
          <meshStandardMaterial color={CHARCOAL} roughness={0.55} metalness={0.2} />
        </mesh>
        <mesh position={[0, GLASS_HEIGHT + 1.75, FRONT_Z + 0.31]}>
          <planeGeometry args={[9.6, 2.4]} />
          <meshStandardMaterial map={sign} transparent emissive="#fff3dc" emissiveMap={sign} emissiveIntensity={0.9} toneMapped={false} />
        </mesh>

        {/* Oak-slat pilasters at both ends */}
        {[-1, 1].map((s) =>
          Array.from({ length: 6 }, (_, k) => (
            <mesh key={`${s}-${k}`} position={[s * (half - 0.15 - k * 0.2), GLASS_HEIGHT / 2, FRONT_Z + 0.08]} castShadow>
              <boxGeometry args={[0.12, GLASS_HEIGHT, 0.16]} />
              <meshStandardMaterial color={OAK} roughness={0.6} />
            </mesh>
          )),
        )}

        {/* Glass with mullions */}
        {panes.map((p, i) => (
          <group key={i}>
            <Glass width={p.w - 0.06} height={GLASS_HEIGHT} position={[p.x, GLASS_HEIGHT / 2, FRONT_Z]} />
            <Bar args={[0.07, GLASS_HEIGHT, 0.12]} position={[p.x - p.w / 2, GLASS_HEIGHT / 2, FRONT_Z]} />
          </group>
        ))}
        {[-1, 1].map((s) => (
          <Bar key={s} args={[0.07, GLASS_HEIGHT, 0.12]} position={[s * (half - 1.4), GLASS_HEIGHT / 2, FRONT_Z]} />
        ))}
        <Bar args={[shop.width - 2.8, 0.08, 0.12]} position={[0, 0.04, FRONT_Z]} />

        {/* Transom glass over the doors, with the welcome lettering */}
        <Glass width={DOOR_WIDTH} height={GLASS_HEIGHT - DOOR_HEIGHT} position={[0, (GLASS_HEIGHT + DOOR_HEIGHT) / 2, FRONT_Z]} />
        <Bar args={[DOOR_WIDTH + 0.14, 0.08, 0.14]} position={[0, DOOR_HEIGHT, FRONT_Z]} />
        <mesh position={[0, (GLASS_HEIGHT + DOOR_HEIGHT) / 2, FRONT_Z + 0.02]}>
          <planeGeometry args={[2.6, 0.65]} />
          <meshBasicMaterial map={decal} transparent toneMapped={false} />
        </mesh>
        <SlidingDoors />

        {/* Canopy with warm downlights */}
        <mesh position={[0, GLASS_HEIGHT + 0.05, FRONT_Z + 0.95]} castShadow receiveShadow>
          <boxGeometry args={[DOOR_WIDTH + 3.4, 0.16, 1.9]} />
          <meshStandardMaterial color={CHARCOAL} roughness={0.5} metalness={0.3} />
        </mesh>
        {[-1.6, 0, 1.6].map((x) => (
          <mesh key={x} position={[x, GLASS_HEIGHT - 0.035, FRONT_Z + 1.1]} rotation-x={Math.PI / 2}>
            <circleGeometry args={[0.09, 20]} />
            <meshStandardMaterial color="#fff2d6" emissive="#fff2d6" emissiveIntensity={2} toneMapped={false} />
          </mesh>
        ))}

        {/* Entrance mat */}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, FRONT_Z + 0.9]} receiveShadow>
          <planeGeometry args={[DOOR_WIDTH, 1.4]} />
          <meshStandardMaterial color="#2c312e" roughness={1} />
        </mesh>

        {/* Planters with clipped box balls and grasses */}
        {[-1, 1].map((s) => {
          const cx = s * (DOOR_WIDTH / 2 + 1.9);
          return (
            <group key={s} position={[cx, 0, FRONT_Z + 0.8]}>
              <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.6, 0.64, 0.8]} />
                <meshStandardMaterial color={FRAME} roughness={0.6} metalness={0.25} />
              </mesh>
              <mesh position={[0, 0.63, 0]}>
                <boxGeometry args={[2.5, 0.02, 0.7]} />
                <meshStandardMaterial color="#3b2f25" roughness={1} />
              </mesh>
              <BoxwoodBall position={[-0.8, 0.95, 0]} radius={0.36} />
              <BoxwoodBall position={[0.8, 0.95, 0]} radius={0.36} />
              <Grass position={[0, 0.64, 0]} height={1.1} />
            </group>
          );
        })}
      </group>

      {/* Street trees either side of the shop, and lawn with shrubs along its sides */}
      {[-1, 1].flatMap((s) => [3.5, 9, 14.5].map((d, i) => (
        <StreetTree key={`${s}-${d}`} position={[s * (half + d), 0, FRONT_Z + 2.2]} seed={i + (s > 0 ? 5 : 0)} />
      )))}
      {[-1, 1].flatMap((s) => [-2, -7, -12].map((z) => (
        <BoxwoodBall key={`${s}${z}`} position={[s * (half + 1.4), 0.55, FRONT_Z + z]} radius={0.7} />
      )))}

      {/* Street lamps */}
      {[-1, 1].map((s) => <StreetLamp key={s} x={s * (half - 1)} z={FRONT_Z + SIDEWALK_DEPTH - 0.5} />)}
    </group>
  );
}
