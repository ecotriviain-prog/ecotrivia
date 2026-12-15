import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { Box3, Material, Mesh, Source, Texture } from 'three';
import type { Hall } from './loadHall';

/** Close enough to read packet and price-tag printing (metres from the table's edge). */
const NEAR = 5;
/** Keep the sharp picture until you're this far, so it doesn't flick back and forth at the edge. */
const KEEP = 8;
/**
 * At most this many full-size pictures at once (each ~20 MB of graphics memory on the phone). A price-tag
 * sheet serves a whole row of tables, so at a table its packets and up to two tag sheets are all "near".
 */
const MAX = 6;
const CHECK_EVERY = 0.4;
const BASE = '/store3d/hd';

/** A material's picture slot (map, emissiveMap …) and the phone model's own texture in it. */
interface Slot {
  material: Material & Record<string, unknown>;
  key: string;
  low: Texture;
}

interface Label {
  name: string;
  /** Every place this picture is shown (normally one material, shared by many meshes). */
  slots: Slot[];
  /** Where the tables using it stand. */
  box: Box3;
  state: 'low' | 'loading' | 'hd' | 'failed';
  /**
   * The full-size copies while you're near. They're separate textures, not a new picture in the old one:
   * three.js sizes a texture's graphics memory once, so a bigger picture wouldn't fit (and wouldn't show).
   */
  hd: Map<Texture, Texture>;
}

/**
 * Phones load the lighter model, whose pictures are half size: fine across the hall, blurry when you
 * stand at a table and read the packets. This swaps in the full-size picture (public/store3d/hd, made by
 * virtual-store-3d/scripts/extract_hd_labels.py) for the few tables near you, and back as you walk on.
 */
export function HdLabels({ hall }: { hall: Hall }) {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const labels = useRef<Label[]>([]);
  const since = useRef(0);

  useEffect(() => {
    let live = true;
    fetch(`${BASE}/index.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((index: { version?: string; images: string[] } | null) => {
        // Pictures from another export wouldn't line up with this model's packets.
        if (!live || !index || index.version !== hall.data.version) return;
        const wanted = new Set(index.images);
        const found = new Map<string, Label>();
        hall.scene.updateMatrixWorld(true);
        hall.scene.traverse((o) => {
          const mesh = o as Mesh;
          if (!mesh.isMesh) return;
          for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
            const material = m as Material & Record<string, unknown>;
            for (const [key, v] of Object.entries(material)) {
              const t = v as Texture | null;
              if (!t?.isTexture || !wanted.has(t.name)) continue;
              let label = found.get(t.name);
              if (!label) found.set(t.name, (label = { name: t.name, slots: [], box: new Box3(), state: 'low', hd: new Map() }));
              if (!label.slots.some((s) => s.material === material && s.key === key)) label.slots.push({ material, key, low: t });
              label.box.expandByObject(mesh);
            }
          }
        });
        labels.current = [...found.values()];
        // Local dev only: lets browser tests see which pictures are sharp right now.
        if (import.meta.env.DEV) {
          const w = window as unknown as { __vsHd?: () => string[]; __vsGpuTextures?: () => number };
          w.__vsHd = () => labels.current.filter((l) => l.state === 'hd').map((l) => l.name);
          w.__vsGpuTextures = () => gl.info.memory.textures;
        }
      })
      .catch(() => undefined); // no sharp pictures: the store still works with its own
    return () => {
      live = false;
      labels.current.forEach(toLow);
      labels.current = [];
    };
  }, [hall, gl]);

  useFrame((_, dt) => {
    since.current += dt;
    if (since.current < CHECK_EVERY || !labels.current.length) return;
    since.current = 0;
    const at = camera.position;
    const near = labels.current
      .map((l) => ({ l, d: l.box.distanceToPoint(at) }))
      .filter(({ l, d }) => l.state !== 'failed' && d < (l.state === 'low' ? NEAR : KEEP))
      .sort((a, b) => a.d - b.d)
      .slice(0, MAX)
      .map(({ l }) => l);
    for (const l of labels.current) {
      if (near.includes(l)) {
        if (l.state === 'low') toHd(l, hall.data.version);
      } else if (l.state === 'hd' || l.state === 'loading') {
        toLow(l);
      }
    }
  });

  return null;
}

function toHd(l: Label, version?: string) {
  l.state = 'loading';
  const img = new Image();
  img.decoding = 'async';
  img.src = `${BASE}/${encodeURIComponent(l.name)}.webp${version ? `?v=${version}` : ''}`;
  img
    .decode()
    .then(() => {
      if (l.state !== 'loading') return; // walked away while it downloaded
      for (const slot of l.slots) {
        let hd = l.hd.get(slot.low);
        if (!hd) {
          hd = slot.low.clone(); // same wrapping, filtering, colour space and UV set
          hd.source = new Source(img);
          hd.needsUpdate = true;
          l.hd.set(slot.low, hd);
        }
        slot.material[slot.key] = hd;
      }
      l.state = 'hd';
    })
    .catch(() => {
      l.state = 'failed';
    });
}

function toLow(l: Label) {
  for (const slot of l.slots) slot.material[slot.key] = slot.low;
  // Frees the full-size copies' graphics memory (the phone model's own pictures stay as they were).
  for (const hd of l.hd.values()) hd.dispose();
  l.hd.clear();
  if (l.state !== 'failed') l.state = 'low';
}
