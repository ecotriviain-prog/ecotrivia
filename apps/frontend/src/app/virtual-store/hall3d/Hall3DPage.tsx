import type { Product } from '@ecotrivia/shared-utility';
import { Canvas } from '@react-three/fiber';
import { AgXToneMapping } from 'three';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, CartDrawer, Icon, IconButton, LoadError } from '@/components';
import { useCart } from '@/context';
import { PATHS } from '@/router/paths';
import { CatalogSheet } from '../components/catalog-sheet';
import { Joystick } from '../components/joystick';
import { ProductPanel } from '../components/product-panel';
import { CartPill, Hint, Leave, Title, Top } from '../components/tour-hud/TourHud.style';
import { Overlay, Page, Progress, Stage } from '../VirtualStorePage.style';
import { Percent, SeeButton } from './Hall3DPage.style';
import { HallScene, Pins } from './HallScene';
import { Hall, loadHall, StoreTable } from './loadHall';
import type { WalkApi } from './WalkControls';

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
  const instant = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  useEffect(() => {
    document.title = 'Virtual store | EcoTrivia';
    return () => { document.title = 'EcoTrivia'; };
  }, []);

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

  const closePanel = useCallback(() => setSelected(undefined), []);
  const closeSheet = useCallback(() => { setSheet(undefined); setSelected(undefined); }, []);
  const tables = hall?.data.tables ?? [];
  const sheetTable = tables.find((t) => t.slug === sheet);
  // Chips: the other tables of the same area (the plaza's two tables go together).
  const siblings = sheetTable ? tables.filter((t) => t.parent === sheetTable.parent) : [];
  const leave = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(PATHS.home));

  return (
    <Page aria-label="EcoTrivia virtual store">
      <Stage>
        {webgl && hall && (
          <Canvas
            shadows={quality === 'high' && !hall.data.lightmap}
            dpr={quality === 'high' ? [1, 1.75] : [1, 1.25]}
            camera={{ fov: 62, near: 0.05, far: 300 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            // The baked light was made to be seen through Blender's AgX curve: use the same one.
            onCreated={({ gl }) => { if (hall.data.lightmap) gl.toneMapping = AgXToneMapping; }}
          >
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
        <CartPill>
          <IconButton icon="cart" aria-label={`Cart, ${cart?.itemCount ?? 0} items`} count={cart?.itemCount} aria-haspopup="dialog" onClick={openCart} />
        </CartPill>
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
