import { useMemo } from 'react';
import { foliageTexture } from './textures';

type Vec3 = [number, number, number];

// A seeded random, so every plant looks the same on every visit.
const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/** A clipped box ball: dense leaf texture on a slightly lumpy sphere. */
export function BoxwoodBall({ position, radius }: { position: Vec3; radius: number }) {
  const leaves = useMemo(() => foliageTexture(), []);
  return (
    <mesh position={position} castShadow receiveShadow>
      <icosahedronGeometry args={[radius, 4]} />
      <meshStandardMaterial map={leaves} color="#8fb37a" roughness={0.95} />
    </mesh>
  );
}

/** A tuft of ornamental grass: thin blades fanning out. */
export function Grass({ position, height }: { position: Vec3; height: number }) {
  const blades = useMemo(() => {
    const r = random(Math.round(position[0] * 100) + 31);
    return Array.from({ length: 26 }, () => ({
      rotY: r() * Math.PI * 2,
      lean: 0.12 + r() * 0.35,
      h: height * (0.6 + r() * 0.4),
      tone: r() > 0.5 ? '#9db36a' : '#c4b97c',
    }));
  }, [position, height]);
  return (
    <group position={position}>
      {blades.map((b, i) => (
        <group key={i} rotation-y={b.rotY}>
          <mesh rotation-z={b.lean} position={[-Math.sin(b.lean) * b.h * 0.5, (Math.cos(b.lean) * b.h) / 2, 0]} castShadow>
            <coneGeometry args={[0.018, b.h, 4]} />
            <meshStandardMaterial color={b.tone} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface PottedProps {
  position: Vec3;
  /** Overall height of the plant above the pot. */
  size?: number;
  pot?: 'terracotta' | 'white' | 'black';
  seed?: number;
}

const POT = { terracotta: '#b8663f', white: '#f1eee8', black: '#1d1f1e' };

/** A pot with long leaves arching out of it (reads as a snake plant / dracaena / palm). */
export function PottedPlant({ position, size = 0.6, pot = 'white', seed = 1 }: PottedProps) {
  const leaves = useMemo(() => {
    const r = random(seed * 7919);
    return Array.from({ length: 11 }, (_, i) => ({
      rotY: (i / 11) * Math.PI * 2 + r() * 0.4,
      tilt: 0.12 + r() * 0.5,
      len: size * (0.65 + r() * 0.45),
      tone: ['#2f6a3a', '#3f7d44', '#4f8f4a', '#2a5c34'][Math.floor(r() * 4)],
    }));
  }, [seed, size]);
  const potH = size * 0.42;
  const potR = size * 0.24;
  return (
    <group position={position}>
      <mesh position={[0, potH / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[potR, potR * 0.78, potH, 24]} />
        <meshStandardMaterial color={POT[pot]} roughness={pot === 'black' ? 0.5 : 0.75} />
      </mesh>
      <mesh position={[0, potH - 0.01, 0]}>
        <cylinderGeometry args={[potR * 0.94, potR * 0.94, 0.02, 24]} />
        <meshStandardMaterial color="#3a2c21" roughness={1} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i} position={[0, potH, 0]} rotation-y={l.rotY}>
          {/* A unit sphere squashed into a long, thin leaf. */}
          <mesh
            rotation-z={l.tilt}
            position={[-Math.sin(l.tilt) * l.len * 0.5, (Math.cos(l.tilt) * l.len) / 2, 0]}
            scale={[0.12 * size, l.len, 0.03 * size]}
            castShadow
          >
            <sphereGeometry args={[0.5, 10, 12]} />
            <meshStandardMaterial color={l.tone} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
