import type { Category, Product } from '@ecotrivia/shared-utility';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { RepeatWrapping, Texture } from 'three';
import {
  AISLE_LENGTH, AISLES_FRONT_Z, aisleCenterX, aisleSlots, ROOM_HEIGHT, SHELF_BOARDS, SHELF_DEPTH, SHELF_HEIGHT,
  shelfCenterX, shelfCenterZ,
} from './layout';
import { ProductDisplay } from './ProductDisplay';
import { loadPhoto, oakTexture, placeholderTexture, posterLabelTexture, signTexture } from './textures';

export interface StoreAisle {
  category: Category;
  products: Product[];
}

/** The category's own photo, or its first product's. */
const categoryPhoto = (a: StoreAisle) => {
  const v = a.category.image ?? a.products[0]?.photos[0]?.variants ?? [];
  return (v.find((x) => x.width >= 360) ?? v[v.length - 1])?.url;
};

/** Photos load once the shopper is within this distance of the aisle. */
const LOAD_WITHIN = 16;

/** Oak with the grain running along the shelf (the box's long side is its depth axis). */
function useGrain(): Texture {
  return useMemo(() => {
    const t = oakTexture().clone();
    t.needsUpdate = true;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.center.set(0.5, 0.5);
    t.rotation = Math.PI / 2;
    t.repeat.set(1, 3);
    return t;
  }, []);
}

const BLACK = '#1b1d1c';

/** Matte-black steel frame, oak boards, white back: modern gondola shelving. */
function ShelfUnit({ x, side, grain }: { x: number; side: -1 | 1; grain: Texture }) {
  const backX = side * (SHELF_DEPTH / 2 - 0.015);
  const frontX = -side * (SHELF_DEPTH / 2);
  const posts = [-AISLE_LENGTH / 2, -AISLE_LENGTH / 6, AISLE_LENGTH / 6, AISLE_LENGTH / 2];
  return (
    <group position={[shelfCenterX(x, side), 0, shelfCenterZ]}>
      <mesh position={[backX, SHELF_HEIGHT / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.025, SHELF_HEIGHT, AISLE_LENGTH]} />
        <meshStandardMaterial color="#f3f1ec" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[SHELF_DEPTH, 0.12, AISLE_LENGTH]} />
        <meshStandardMaterial color={BLACK} roughness={0.5} metalness={0.3} />
      </mesh>
      {[...SHELF_BOARDS, SHELF_HEIGHT].map((y) => (
        <group key={y} position={[0, y - 0.016, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[SHELF_DEPTH, 0.032, AISLE_LENGTH]} />
            <meshStandardMaterial map={grain} roughness={0.5} />
          </mesh>
          {y !== SHELF_HEIGHT && (
            <mesh position={[frontX - side * 0.005, -0.008, 0]}>
              <boxGeometry args={[0.01, 0.04, AISLE_LENGTH]} />
              <meshStandardMaterial color={BLACK} roughness={0.4} metalness={0.4} />
            </mesh>
          )}
        </group>
      ))}
      {/* Steel uprights */}
      {posts.map((z) => (
        <mesh key={z} position={[frontX - side * 0.02, SHELF_HEIGHT / 2, z]} castShadow>
          <boxGeometry args={[0.04, SHELF_HEIGHT, 0.04]} />
          <meshStandardMaterial color={BLACK} roughness={0.45} metalness={0.5} />
        </mesh>
      ))}
      {[-1, 1].map((end) => (
        <mesh key={end} position={[0, SHELF_HEIGHT / 2, end * (AISLE_LENGTH / 2 + 0.012)]} castShadow receiveShadow>
          <boxGeometry args={[SHELF_DEPTH, SHELF_HEIGHT, 0.024]} />
          <meshStandardMaterial color={BLACK} roughness={0.5} metalness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/** Square photo of the category on the shelf end facing the entrance, with its name under it. */
function EndPoster({ x, photo, title }: { x: number; photo?: string; title: string }) {
  const [tex, setTex] = useState<Texture>();
  const label = useMemo(() => posterLabelTexture(title), [title]);
  const fallback = useMemo(() => placeholderTexture(title), [title]);
  useEffect(() => {
    if (!photo) return;
    let live = true;
    loadPhoto(photo).then((t) => (live ? setTex(t) : t.dispose())).catch(() => undefined);
    return () => { live = false; };
  }, [photo]);
  useEffect(() => () => { label.dispose(); fallback.dispose(); }, [label, fallback]);
  const z = AISLES_FRONT_Z + 0.03;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.42, 0]}>
        <planeGeometry args={[0.44, 0.44]} />
        <meshStandardMaterial map={tex ?? fallback} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.13, 0]}>
        <planeGeometry args={[0.44, 0.086]} />
        <meshStandardMaterial map={label} roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Slim black sign hanging over the aisle's mouth, readable from both sides. */
function HangingSign({ x, number, title }: { x: number; number: number; title: string }) {
  const tex = useMemo(() => signTexture(`Aisle ${number}`, title), [number, title]);
  useEffect(() => () => tex.dispose(), [tex]);
  const y = 3.1;
  return (
    <group position={[x, y, AISLES_FRONT_Z + 0.25]}>
      {[0, Math.PI].map((r) => (
        <mesh key={r} rotation-y={r} position={[0, 0, r ? -0.012 : 0.012]}>
          <planeGeometry args={[2.1, 0.53]} />
          <meshStandardMaterial map={tex} roughness={0.5} />
        </mesh>
      ))}
      {[-0.85, 0.85].map((dx) => (
        <mesh key={dx} position={[dx, (ROOM_HEIGHT - y) / 2 + 0.26, 0]}>
          <cylinderGeometry args={[0.005, 0.005, ROOM_HEIGHT - y - 0.26, 6]} />
          <meshStandardMaterial color="#111" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

interface Props {
  aisle: StoreAisle;
  index: number;
  count: number;
  onSelect: (product: Product) => void;
}

/** One category's aisle: shelves both sides, a hanging sign, and its products on display. */
export function Aisle({ aisle, index, count, onSelect }: Props) {
  const x = aisleCenterX(index, count);
  const slots = useMemo(() => aisleSlots(x), [x]);
  const grain = useGrain();
  const [near, setNear] = useState(false);
  const since = useRef(0);

  // Check now and then (not every frame) whether the shopper has come close.
  useFrame(({ camera }, dt) => {
    if (near) return;
    since.current += dt;
    if (since.current < 0.4) return;
    since.current = 0;
    if (Math.hypot(camera.position.x - x, camera.position.z - shelfCenterZ) < LOAD_WITHIN) setNear(true);
  });

  return (
    <group>
      <ShelfUnit x={x} side={-1} grain={grain} />
      <ShelfUnit x={x} side={1} grain={grain} />
      <HangingSign x={x} number={index + 1} title={aisle.category.name} />
      {([-1, 1] as const).map((side) => (
        <EndPoster key={side} x={shelfCenterX(x, side)} photo={categoryPhoto(aisle)} title={aisle.category.name} />
      ))}
      {aisle.products.slice(0, slots.length).map((p, i) => (
        <ProductDisplay key={p.id} product={p} slot={slots[i]} near={near} onSelect={onSelect} />
      ))}
    </group>
  );
}
