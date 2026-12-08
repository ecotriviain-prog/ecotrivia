import type { Product } from '@ecotrivia/shared-utility';
import { Canvas } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MathUtils, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader, Vector3 } from 'three';
import { Button, CartDrawer } from '@/components';
import { useQuery } from '@/hooks/useQuery';
import { PATHS } from '@/router/paths';
import { ArrowHotspot, HotspotLayer, ProductCardHotspot, SignHotspot } from './components/hotspots';
import { Minimap } from './components/minimap';
import { ProductPanel } from './components/product-panel';
import { TourHud } from './components/tour-hud';
import { loadZoneProducts } from './tour/loadZoneProducts';
import { direction, MAX_FOV, MIN_FOV, PanoramaScene, Pins, View } from './tour/PanoramaScene';
import { placeholderPanorama } from './tour/placeholder';
import { useTourControls } from './tour/useTourControls';
import { linkSpot, signSize, spreadSpots, toSpot, zoneById, ZoneId, ZONES } from './tour/zones';
import { Fade, Overlay, Page, Progress, Stage } from './VirtualStorePage.style';

/** Where the tour opens: the main hall (the shop front comes first once its picture exists). */
const START: ZoneId = 'hall';
/** How far down the floor arrows sit when a link doesn't say. */
const ARROW_PITCH = -22;
/** Product cards' width in the scene (radians): about a shelf pot's size at the default zoom. */
const CARD_SIZE = 0.075;
/** Start fully zoomed out (a wide picture limits this to what fits). */
const startFov = (id: ZoneId) => (zoneById(id).image ? 90 : 75);

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

const loader = new TextureLoader();
loader.setCrossOrigin('anonymous');

/**
 * The virtual store as a 360° tour of a greenhouse nursery: look around each zone, follow the
 * floor arrows (or the map) to the next, and tap the green dots to see products and add them to the cart.
 */
export function VirtualStorePage() {
  const navigate = useNavigate();
  const [zoneId, setZoneId] = useState<ZoneId>(START);
  const zone = zoneById(zoneId);
  const [texture, setTexture] = useState<Texture>();
  const [fading, setFading] = useState(false);
  const [hint, setHint] = useState(true);
  const [selected, setSelected] = useState<Product>();
  const [webgl] = useState(hasWebGL);
  const instant = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const stage = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ yaw: zone.startYaw, pitch: 0, fov: startFov(START), spinYaw: 0, spinPitch: 0, dragging: false });
  const pins = useRef<Pins>(new Map());
  const textures = useRef(new Map<ZoneId, Promise<Texture>>());

  /** Each zone's panorama, loaded once (the drawn stand-in until the real photo exists). */
  const loadZone = useCallback((id: ZoneId) => {
    let p = textures.current.get(id);
    if (!p) {
      const z = zoneById(id);
      const url = z.image?.url ?? z.panorama;
      p = url
        ? loader.loadAsync(url).then((t) => {
          t.colorSpace = SRGBColorSpace;
          t.anisotropy = 8;
          if (z.image) {
            // Seen from inside the curved wall, so mirror it back the right way round.
            t.wrapS = RepeatWrapping;
            t.repeat.x = -1;
            t.offset.x = 1;
          }
          return t;
        })
        : document.fonts.ready.then(() => placeholderPanorama(z.name));
      textures.current.set(id, p);
    }
    return p;
  }, []);

  useEffect(() => {
    document.title = 'Virtual store | EcoTrivia';
    void loadZone(START).then(setTexture);
    zoneById(START).links.forEach((l) => void loadZone(l.to));
    return () => {
      document.title = 'EcoTrivia';
      void Promise.all(textures.current.values()).then((ts) => ts.forEach((t) => t.dispose()));
    };
  }, [loadZone]);

  useEffect(() => {
    if (!texture || !hint) return;
    const t = setTimeout(() => setHint(false), 9000);
    return () => clearTimeout(t);
  }, [texture, hint]);

  const interact = useCallback(() => setHint(false), []);
  useTourControls(stage, view, interact);

  const go = async (id: ZoneId) => {
    if (id === zoneId || fading) return;
    setSelected(undefined);
    setHint(false);
    if (!instant) setFading(true);
    const [tex] = await Promise.all([loadZone(id), new Promise((r) => setTimeout(r, instant ? 0 : 260))]);
    const z = zoneById(id);
    view.current = { ...view.current, yaw: z.startYaw, pitch: 0, fov: startFov(id), spinYaw: 0, spinPitch: 0 };
    setZoneId(id);
    setTexture(tex);
    requestAnimationFrame(() => setFading(false));
    z.links.forEach((l) => void loadZone(l.to)); // the next zones, ready before you get there
  };

  const zoom = (by: number) => {
    view.current.fov = MathUtils.clamp(view.current.fov + by, MIN_FOV, MAX_FOV);
    setHint(false);
  };
  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stage.current?.parentElement?.requestFullscreen?.().catch(() => undefined);
  };
  const leave = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(PATHS.home));
  const closePanel = useCallback(() => setSelected(undefined), []);

  const { data: products } = useQuery(`tour-zone:${zoneId}`, () => loadZoneProducts(zone));
  const spots = zone.spots ?? spreadSpots(products?.length ?? 0);

  /** Hands a marker's element to the panorama, which keeps it on its spot as you look around. */
  const pin = (id: string, dir: Vector3, size?: [number, number]) => (el: HTMLDivElement | null) => {
    if (el) pins.current.set(id, { dir, el, size });
    else pins.current.delete(id);
  };

  return (
    <Page aria-label="EcoTrivia 360° virtual store">
      <Stage ref={stage}>
        {webgl && texture && (
          <Canvas camera={{ fov: 75, near: 0.1, far: 500, position: [0, 0, 0] }} dpr={[1, 2]} gl={{ antialias: true }}>
            <PanoramaScene key={zoneId} texture={texture} wide={zone.image} view={view} pins={pins} />
          </Canvas>
        )}
        {texture && (
          <HotspotLayer>
            {zone.links.map((l) => {
              const at = linkSpot(zone, l, ARROW_PITCH);
              const key = `${zoneId}-${l.to}`;
              const label = zoneById(l.to).name;
              const onGo = () => void go(l.to);
              return l.sign ? (
                <SignHotspot key={key} pin={pin(`sign-${key}`, direction(at.yaw, at.pitch), signSize(zone, l.sign))} label={label} onGo={onGo} />
              ) : (
                <ArrowHotspot key={key} pin={pin(`arrow-${key}`, direction(at.yaw, at.pitch))} label={label} onGo={onGo} />
              );
            })}
            {products?.slice(0, spots.length).map((p, i) => {
              const at = toSpot(zone, spots[i]);
              return (
                <ProductCardHotspot
                  key={`${zoneId}-${p.id}`}
                  pin={pin(`product-${zoneId}-${p.id}`, direction(at.yaw, at.pitch), [CARD_SIZE, CARD_SIZE])}
                  product={p}
                  onSelect={setSelected}
                />
              );
            })}
          </HotspotLayer>
        )}
      </Stage>

      <Minimap zones={ZONES} current={zoneId} onGo={(id) => void go(id)} />
      <TourHud
        zones={ZONES}
        current={zoneId}
        showHint={!!texture && hint}
        onLeave={leave}
        onGo={(id) => void go(id)}
        onZoom={zoom}
        onFullscreen={fullscreen}
      />
      <Fade data-on={fading} aria-hidden />

      {!webgl ? (
        <Overlay>
          <p>Your browser can't show the 360° store. You can still browse every product in the shop.</p>
          <Button onClick={() => navigate(PATHS.shop)}>Go to the shop</Button>
        </Overlay>
      ) : (
        <Overlay data-hidden={!!texture} aria-hidden={!!texture}>
          <p>Opening the store…</p>
          <Progress />
        </Overlay>
      )}

      {selected && <ProductPanel product={selected} onClose={closePanel} />}
      <CartDrawer />
    </Page>
  );
}
