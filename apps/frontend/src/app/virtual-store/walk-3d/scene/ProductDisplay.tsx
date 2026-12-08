import { formatPrice, Product } from '@ecotrivia/shared-utility';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Group, Texture } from 'three';
import { CARD_SIZE, Slot } from './layout';
import { labelTexture, loadPhoto, placeholderTexture } from './textures';

interface Props {
  product: Product;
  slot: Slot;
  /** The shopper is close enough: load the real photo. */
  near: boolean;
  onSelect: (product: Product) => void;
}

/** A photo of the product's middle size or so: sharp at shelf distance, light to download. */
const photoUrl = (p: Product) => {
  const variants = p.photos[0]?.variants ?? [];
  return (variants.find((v) => v.width >= 360) ?? variants[variants.length - 1])?.url;
};

/**
 * One product on a shelf: its photo on a white display board leaning slightly back,
 * with a price label on the shelf edge. Grows a little when pointed at; tap to open it.
 */
export function ProductDisplay({ product, slot, near, onSelect }: Props) {
  const placeholder = useMemo(() => placeholderTexture(product.name), [product.name]);
  const label = useMemo(
    () => labelTexture(product.name, `${product.maxPrice > product.price ? 'from ' : ''}${formatPrice(product.price)}`),
    [product.name, product.price, product.maxPrice],
  );
  const [photo, setPhoto] = useState<Texture>();
  const [hovered, setHovered] = useState(false);
  const board = useRef<Group>(null);

  useEffect(() => {
    const url = photoUrl(product);
    if (!near || !url) return;
    let live = true;
    loadPhoto(url).then((t) => (live ? setPhoto(t) : t.dispose())).catch(() => undefined);
    return () => { live = false; };
  }, [near, product]);

  useEffect(() => () => { placeholder.dispose(); label.dispose(); }, [placeholder, label]);
  useEffect(() => () => photo?.dispose(), [photo]);

  useFrame((_, dt) => {
    const g = board.current;
    if (!g) return;
    const target = hovered ? 1.07 : 1;
    g.scale.setScalar(g.scale.x + (target - g.scale.x) * Math.min(1, dt * 12));
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };
  const out = () => {
    setHovered(false);
    document.body.style.cursor = '';
  };
  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return; // that was a drag to look around
    e.stopPropagation();
    onSelect(product);
  };

  return (
    <group position={slot.position} rotation-y={slot.rotationY}>
      <group ref={board} rotation-x={-0.09} onPointerOver={over} onPointerOut={out} onClick={click}>
        <mesh position={[0, 0, -0.012]} castShadow receiveShadow>
          <boxGeometry args={[CARD_SIZE + 0.03, CARD_SIZE + 0.03, 0.018]} />
          <meshStandardMaterial color="#f7f4ee" roughness={0.5} />
        </mesh>
        <mesh>
          <planeGeometry args={[CARD_SIZE, CARD_SIZE]} />
          <meshStandardMaterial map={photo ?? placeholder} roughness={0.42} metalness={0} />
        </mesh>
      </group>
      {/* Shelf-edge label */}
      <mesh position={[0, -CARD_SIZE / 2 - 0.045, 0.13]} rotation-x={-0.25}>
        <planeGeometry args={[0.3, 0.066]} />
        <meshStandardMaterial map={label} roughness={0.6} />
      </mesh>
    </group>
  );
}
