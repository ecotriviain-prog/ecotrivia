import { Color, EquirectangularReflectionMapping, InstancedMesh, Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, SRGBColorSpace, Texture } from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

/** What the Blender export writes next to the model (three.js coordinates, metres). */
export interface HallData {
  name: string;
  /** Changes with every export: part of the model's address, so browsers never show an old one. */
  version?: string;
  /** Background/light panorama file (default sky.hdr). */
  sky?: string;
  /**
   * Light baked in Blender: the light maps were stored divided by this, so it's how bright full white is.
   * Present → baked surfaces show their light map and the scene needs no live shadows.
   */
  lightmap?: number;
  /**
   * Entrance steps (three.js z, growing towards the street): level with the shop floor up to `from`,
   * stepping down to `drop` below it by `to`, and the street level beyond.
   */
  steps?: { from: number; to: number; drop: number };
  /** Big models come in parts (the host serves files up to 25 MiB): joined in order, they are the GLB. */
  parts?: string[];
  /** Total size of the parts, for the progress bar. */
  bytes?: number;
  /** Store: one per subcategory table (three.js coordinates). */
  tables?: StoreTable[];
  spawn: { position: [number, number, number]; yaw: number };
  /** minX, minZ, maxX, maxZ */
  bounds: [number, number, number, number];
  slots: [number, number, number][];
  /** Sign mesh name → section it leads to. */
  signs: Record<string, string>;
  /** [minX, minZ, maxX, maxZ] footprints you can't walk through. */
  colliders: [number, number, number, number][];
}

export interface StoreTable {
  slug: string;
  name: string;
  parent: string | null;
  parentName: string | null;
  center: [number, number, number];
  /** Where you stand to look at it (the "See" button shows near here). */
  front: [number, number, number];
}

export interface Hall {
  /** Which model this is: 'store' (full) or 'store_mobile' (lighter, for phones). */
  file: string;
  scene: Object3D;
  sky: Texture;
  data: HallData;
}

const BASE = '/store3d';

/**
 * Loads the hall model, its sky light and its markers. `onProgress` gets 0–1 while the model
 * (the big file) downloads.
 */
export async function loadHall(name: string, onProgress: (f: number) => void): Promise<Hall> {
  const draco = new DRACOLoader();
  draco.setDecoderPath('/draco/');
  const gltf = new GLTFLoader();
  gltf.setDRACOLoader(draco);
  const data = (await fetch(`${BASE}/${name}.json`, { cache: 'no-cache' }).then((r) => r.json())) as HallData;
  const v = data.version ? `?v=${data.version}` : '';
  const [model, sky] = await Promise.all([
    data.parts
      ? fetchParts(data.parts.map((p) => `${BASE}/${p}${v}`), data.bytes ?? 0, onProgress).then((buf) => gltf.parseAsync(buf, `${BASE}/`))
      : gltf.loadAsync(`${BASE}/${name}.glb${v}`, (e) => e.total && onProgress(e.loaded / e.total)),
    new RGBELoader().loadAsync(`${BASE}/${data.sky ?? 'sky.hdr'}${v}`),
  ]);
  draco.dispose();
  sky.mapping = EquirectangularReflectionMapping;
  const scene = model.scene;
  if (data.lightmap) applyBakedLight(scene, data.lightmap);
  tuneMaterials(scene);
  instanceRepeats(scene);
  if (!data.lightmap) {
    scene.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      const glass = materialName(m).startsWith('Glass');
      m.castShadow = !glass;
      m.receiveShadow = !glass;
    });
  }
  return { file: name, scene, sky, data };
}

/** Downloads the model's parts side by side and joins them into one buffer, reporting progress as they arrive. */
async function fetchParts(urls: string[], total: number, onProgress: (f: number) => void): Promise<ArrayBuffer> {
  const loaded = urls.map(() => 0);
  const chunks = await Promise.all(
    urls.map(async (url, i) => {
      const res = await fetch(url);
      if (!res.ok || !res.body) throw new Error(`${url}: ${res.status}`);
      const reader = res.body.getReader();
      const pieces: Uint8Array[] = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        pieces.push(value);
        loaded[i] += value.length;
        if (total) onProgress(Math.min(1, loaded.reduce((a, b) => a + b, 0) / total));
      }
      return pieces;
    }),
  );
  const out = new Uint8Array(chunks.flat().reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const c of chunks.flat()) {
    out.set(c, at);
    at += c.length;
  }
  return out.buffer;
}

/**
 * Floor, street, tables, wall bases: Blender worked out their light (sun, sky, lamps, every shadow) and
 * saved it as a picture, carried in the emission slot on the second UV set. Show colour × that light,
 * unaffected by the live lights: it already contains them. (Basic material divides light maps by π.)
 */
function applyBakedLight(root: Object3D, scale: number) {
  const swapped = new Map<Material, Material>();
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    const m = mesh.material as MeshStandardMaterial;
    if (!m.isMeshStandardMaterial || !m.emissiveMap || m.emissiveMap.channel !== 1) return;
    let baked = swapped.get(m);
    if (!baked) {
      const light = m.emissiveMap;
      light.colorSpace = SRGBColorSpace;
      baked = new MeshBasicMaterial({
        name: m.name,
        map: m.map,
        // The floor tiles a shade darker and warmer, so the plants stand out against them
        color: m.name.startsWith('Floor') ? m.color.clone().multiply(new Color('#bfb3a4')) : m.color,
        lightMap: light,
        lightMapIntensity: scale * Math.PI,
        side: m.side,
      });
      swapped.set(m, baked);
      m.dispose();
    }
    mesh.material = baked;
  });
}

/**
 * The browser lights the hall with the sky panorama; without care that washes everything out.
 * Glass gets a visible green-grey tint and reflections; the floor is darker, warmer and less mirror-like;
 * everything else takes less sky reflection, so the plants keep their colour and shape.
 */
function tuneMaterials(root: Object3D) {
  const seen = new Set<Material>();
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (seen.has(mat) || !(mat as MeshStandardMaterial).isMeshStandardMaterial) continue;
      seen.add(mat);
      const m = mat as MeshStandardMaterial;
      if (m.name.startsWith('Glass')) {
        m.color = new Color('#a9c4bd');
        m.opacity = 0.34;
        m.transparent = true;
        m.roughness = 0.06;
        m.metalness = 0.25;
        m.envMapIntensity = 1.4;
        m.depthWrite = false;
      } else if (m.name.startsWith('Floor')) {
        m.color = new Color('#bd9b76');      // multiplies the baked tiles: darker, warmer stone
        m.roughness = 0.38;
        m.envMapIntensity = 0.22;          // little blue sky in it, so shadows stay warm
      } else {
        m.envMapIntensity = 0.55;
      }
    }
  });
}

const materialName = (m: Mesh) => (Array.isArray(m.material) ? '' : (m.material as Material).name ?? '');

/**
 * The same plant or pot appears hundreds of times. Draw each kind once, as a GPU-instanced mesh,
 * instead of hundreds of separate draws: the difference between a smooth and a stuttering store.
 */
function instanceRepeats(root: Object3D) {
  root.updateMatrixWorld(true);
  const groups = new Map<string, Mesh[]>();
  root.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh || (m as unknown as InstancedMesh).isInstancedMesh || Array.isArray(m.material)) return;
    const key = `${m.geometry.uuid}|${(m.material as Material).uuid}`;
    const list = groups.get(key);
    if (list) list.push(m);
    else groups.set(key, [m]);
  });
  for (const list of groups.values()) {
    if (list.length < 3) continue;
    const first = list[0];
    const inst = new InstancedMesh(first.geometry, first.material, list.length);
    inst.name = first.name;
    list.forEach((m, i) => inst.setMatrixAt(i, m.matrixWorld));
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    root.add(inst);
    for (const m of list) m.removeFromParent();
  }
}
