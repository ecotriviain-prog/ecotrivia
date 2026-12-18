import type { Product } from '@ecotrivia/shared-utility';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { AgXToneMapping } from 'three';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, CartDrawer, Icon, IconButton, LoadError } from '@/components';
import { useCart } from '@/context';
import { useDropPrerender } from '@/hooks/useDropPrerender';
import { PATHS } from '@/router/paths';
import { CatalogSheet } from '../components/catalog-sheet';
import { Joystick } from '../components/joystick';
import { ProductPanel } from '../components/product-panel';
import { CartPill, Hint, Leave, Title, Top } from '../components/tour-hud/TourHud.style';
import { Overlay, Page, Progress, Stage } from '../VirtualStorePage.style';
import { Percent, RotateCard, SeeButton, Tools, ToolPill } from './Hall3DPage.style';
import { HallScene, Pins } from './HallScene';
import { HdLabels } from './HdLabels';
import { Hall, loadHall, StoreTable } from './loadHall';
import type { WalkApi } from './WalkControls';
import { FIXED_PAGE_META } from '@ecotrivia/shared-utility';
import { usePageMeta } from '@/hooks/usePageMeta';

type Lockable = ScreenOrientation & { lock?: (o: 'landscape') => Promise<void>; unlock?: () => void };
const orientation = () => (typeof screen !== 'undefined' ? (screen.orientation as Lockable | undefined) : undefined);
/** Android Chrome can go full screen and hold the phone sideways; iPhones can't (the shopper turns it). */
const canLock = () => !!document.documentElement.requestFullscreen && !!orientation()?.lock;
const ASKED = 'ecotrivia:vs-sideways-asked';

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

/**
 * The virtual store, built in Blender: start on the street, walk in, and browse the shop's areas and
 * subcategory tables. (The "See …" product panel and game-style controls come next.)
 */
export function Hall3DPage() {
  usePageMeta(FIXED_PAGE_META['/virtual-store']);
  useDropPrerender();
  const navigate = useNavigate();
  const { cart, openCart } = useCart();
  const [hall, setHall] = useState<Hall>();
  const [error, setError] = useState<Error>();
  const [progress, setProgress] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const [hint, setHint] = useState(true);
  const [selected, setSelected] = useState<Product>();
  const [attempt, setAttempt] = useState(0);
  const [webgl] = useState(hasWebGL);
  const walk = useRef<WalkApi>(null);
  const pins = useRef<Pins>(new Map());
  const joystick = useRef({ x: 0, y: 0 });
  const [near, setNear] = useState<StoreTable | null>(null);
  const [sheet, setSheet] = useState<string>();
  const touch = useMemo(() => window.matchMedia('(pointer: coarse)').matches, []);
  const quality = useMemo<'high' | 'low'>(() => (touch || (navigator.hardwareConcurrency ?? 8) <= 4 ? 'low' : 'high'), [touch]);
  // Phones, small tablets and low-memory devices get the lighter model (slimmer plants, smaller pictures).
  const lite = useMemo(() => {
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    return (touch && Math.min(window.screen.width, window.screen.height) < 900) || (memory !== undefined && memory <= 4);
  }, [touch]);
  // Sharpness: draw at up to 2 screen pixels per CSS pixel on phones (their screens have ~3); the monitor
  // below steps it down if the phone can't keep up, and back up when it can.
  const maxDpr = useMemo(() => {
    const device = window.devicePixelRatio || 1;
    return Math.max(1, Math.min(device, touch ? 2 : quality === 'high' ? 1.75 : 1.5));
  }, [touch, quality]);
  const [dpr, setDpr] = useState(maxDpr);
  const phone = useMemo(() => touch && Math.min(window.screen.width, window.screen.height) < 600, [touch]);
  const [portrait, setPortrait] = useState(() => window.matchMedia('(orientation: portrait)').matches);
  const [full, setFull] = useState(false);
  const [sideways, setSideways] = useState<'offer' | 'turn'>();
  const instant = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);


  useEffect(() => {
    if (!webgl) return;
    let live = true;
    setError(undefined);
    const progress = (f: number) => live && setProgress(f);
    // If the lighter model isn't there, the full one still works.
    (lite ? loadHall('store_mobile', progress).catch(() => loadHall('store', progress)) : loadHall('store', progress))
      .then((h) => live && setHall(h))
      .catch((e: Error) => live && setError(e));
    return () => { live = false; };
  }, [webgl, attempt, lite]);

  useEffect(() => {
    if (!drawn || !hint) return;
    const t = setTimeout(() => setHint(false), 10000);
    return () => clearTimeout(t);
  }, [drawn, hint]);

  // Local dev only: lets browser tests walk straight to a table (window.__vsWalk.current.goTo(...)).
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const w = window as unknown as { __vsWalk?: typeof walk };
    w.__vsWalk = walk;
    return () => { delete w.__vsWalk; };
  }, []);

  // Sideways in full screen, Android leaves the camera notch's strip black unless the page may draw there.
  // The store's controls keep clear of it (safe-area insets), so let the picture fill it, on this page only.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name=viewport]');
    if (!meta) return;
    const before = meta.content;
    if (!before.includes('viewport-fit')) meta.content = `${before}, viewport-fit=cover`;
    return () => { meta.content = before; };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)');
    const onTurn = () => setPortrait(mq.matches);
    const onFull = () => setFull(!!document.fullscreenElement);
    mq.addEventListener('change', onTurn);
    document.addEventListener('fullscreenchange', onFull);
    return () => {
      mq.removeEventListener('change', onTurn);
      document.removeEventListener('fullscreenchange', onFull);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    };
  }, []);
  // Held upright once the store appears: suggest turning sideways (once per visit to the site).
  useEffect(() => {
    if (!drawn || !phone || !portrait || sessionStorage.getItem(ASKED)) return;
    sessionStorage.setItem(ASKED, '1');
    setSideways('offer');
  }, [drawn, phone, portrait]);
  useEffect(() => { if (!portrait) setSideways(undefined); }, [portrait]);

  const goSideways = async () => {
    if (!canLock()) { setSideways('turn'); return; }
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await orientation()!.lock!('landscape');
      setSideways(undefined);
    } catch {
      setSideways('turn');
    }
  };
  const goUpright = () => {
    orientation()?.unlock?.();
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
  };

  const closePanel = useCallback(() => setSelected(undefined), []);
  const closeSheet = useCallback(() => { setSheet(undefined); setSelected(undefined); }, []);
  const tables = hall?.data.tables ?? [];
  const sheetTable = tables.find((t) => t.slug === sheet);
  // Chips: the other tables of the same area (the plaza's two tables go together).
  const siblings = sheetTable ? tables.filter((t) => t.parent === sheetTable.parent) : [];
  const leave = () => {
    goUpright();
    return window.history.state?.idx > 0 ? navigate(-1) : navigate(PATHS.home);
  };

  return (
    <Page aria-label="EcoTrivia virtual store">
      <Stage>
        {webgl && hall && (
          <Canvas
            shadows={quality === 'high' && !hall.data.lightmap}
            dpr={dpr}
            camera={{ fov: 62, near: 0.05, far: 300 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            // The baked light was made to be seen through Blender's AgX curve: use the same one.
            onCreated={({ gl }) => { if (hall.data.lightmap) gl.toneMapping = AgXToneMapping; }}
          >
            <PerformanceMonitor
              factor={1}
              flipflops={3}
              onChange={({ factor }) => setDpr(Math.round((1 + (maxDpr - 1) * factor) * 4) / 4)}
              onFallback={() => setDpr(1)}
            />
            {hall.file === 'store_mobile' && <HdLabels hall={hall} />}
            <HallScene
              hall={hall}
              quality={quality}
              instant={instant}
              walk={walk}
              pins={pins}
              onInteract={() => setHint(false)}
              onReady={() => setDrawn(true)}
              onNearTable={setNear}
              joystick={joystick}
            />
          </Canvas>
        )}
      </Stage>

      <Top>
        <Leave type="button" onClick={leave}><Icon name="arrowLeft" size={18} /> Leave store</Leave>
        <Title><Icon name="box" size={18} /> <span>EcoTrivia</span> Virtual Store</Title>
        <Tools>
          {phone && (full || portrait || canLock()) && (
            <ToolPill>
              {full ? (
                <IconButton icon="shrink" aria-label="Exit full screen" onClick={goUpright} />
              ) : portrait ? (
                <IconButton icon="rotate" aria-label="Turn sideways" onClick={() => void goSideways()} />
              ) : (
                <IconButton icon="expand" aria-label="Full screen" onClick={() => void goSideways()} />
              )}
            </ToolPill>
          )}
          <CartPill>
            <IconButton icon="cart" aria-label={`Cart, ${cart?.itemCount ?? 0} items`} count={cart?.itemCount} aria-haspopup="dialog" onClick={openCart} />
          </CartPill>
        </Tools>
      </Top>
      {drawn && hint && (
        <Hint role="note" $top={touch}>
          {touch ? 'Left thumb: walk · Drag anywhere to look · Walk up to a table to see its products' : 'W A S D or arrow keys to walk (Shift to run) · Drag or Q / E to turn · Walk up to a table to see its products'}
        </Hint>
      )}

      {!webgl ? (
        <Overlay>
          <p>Your browser can't show the 3D store. You can still browse every product in the shop.</p>
          <Button onClick={() => navigate(PATHS.shop)}>Go to the shop</Button>
        </Overlay>
      ) : error ? (
        <Overlay><LoadError title="We couldn't open the store" error={error} onRetry={() => setAttempt((n) => n + 1)} /></Overlay>
      ) : (
        <Overlay data-hidden={drawn} aria-hidden={drawn}>
          <p>Opening the store…</p>
          <Progress />
          <Percent>{Math.round(progress * 100)}%</Percent>
        </Overlay>
      )}

      {sideways && portrait && (
        <RotateCard role="dialog" aria-labelledby="vs-sideways-title">
          <Icon name="rotate" size={40} />
          <h2 id="vs-sideways-title">Turn your phone sideways</h2>
          {sideways === 'offer' ? (
            <>
              <p>The store is wider and sharper in landscape.</p>
              <Button startIcon="rotate" onClick={() => void goSideways()}>Turn sideways</Button>
              <Button variant="ghost" onClick={() => setSideways(undefined)}>Stay upright</Button>
            </>
          ) : (
            <>
              <p>Rotate your phone and the store turns with it. If it doesn't, switch off your phone's rotation lock.</p>
              <Button variant="ghost" onClick={() => setSideways(undefined)}>OK</Button>
            </>
          )}
        </RotateCard>
      )}

      {drawn && touch && !sheetTable && <Joystick value={joystick} />}
      {drawn && near && !sheetTable && (
        <SeeButton type="button" onClick={() => setSheet(near.slug)}>
          See {near.name} <Icon name="arrowRight" size={18} />
        </SeeButton>
      )}
      {sheetTable && (
        <CatalogSheet
          category={sheetTable}
          area={sheetTable.parentName ?? undefined}
          siblings={siblings}
          onPick={setSheet}
          onSelect={setSelected}
          onClose={closeSheet}
        />
      )}
      {selected && <ProductPanel product={selected} onClose={closePanel} beside={!!sheetTable} />}
      <CartDrawer />
    </Page>
  );
}
