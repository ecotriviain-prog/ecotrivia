import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const STORAGE_KEY = 'ecotrivia:scroll';
/** How long to keep trying while a page's content is still loading in. */
const RESTORE_FOR_MS = 4000;
/** The page counts as loaded once its height has stayed the same this long. */
const SETTLE_MS = 600;

/** Scroll position per history entry, kept across reloads for this tab. */
const positions = new Map<string, number>(readStored());

/**
 * The key a position is saved under. React Router gives the page a visit starts on the key "default",
 * whatever the address, so on its own every directly opened page would share (and restore) one position;
 * adding the address keeps them apart.
 */
const entryKey = (l: { key: string; pathname: string; search: string }) =>
  l.key === 'default' ? `default:${l.pathname}${l.search}` : l.key;

/**
 * How this document was loaded. On the very first render React Router reports "POP" for every load,
 * so only the browser can tell a refresh or Back into the site (restore) from a fresh visit (top).
 */
function documentLoadRestores(): boolean {
  const nav = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
  return nav ? nav.type === 'reload' || nav.type === 'back_forward' : false;
}

function readStored(): [string, number][] {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function persist() {
  try {
    // The 50 most recent entries are plenty.
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...positions].slice(-50)));
  } catch {
    /* storage full or blocked: positions still work until reload */
  }
}

/**
 * Back / Forward return to where the shopper was; a new page starts at the top.
 *
 * The browser's own restoration runs before our content has loaded (products come from the API),
 * so it lands too high. Instead we remember the position of every history entry and, on Back,
 * keep scrolling to it while the page grows, until it's reached, the shopper scrolls, or time is up.
 * A change of query string alone (filters, sort, more products) doesn't move the page.
 */
export function useScrollRestoration() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const keyRef = useRef(entryKey(location));
  const pathRef = useRef<string | undefined>(undefined);
  const firstRef = useRef(true);

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => positions.set(keyRef.current, window.scrollY));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', persist);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', persist);
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    keyRef.current = entryKey(location);
    const pathChanged = pathRef.current !== location.pathname;
    pathRef.current = location.pathname;
    const first = firstRef.current;
    firstRef.current = false;

    // In-app Back / Forward restore; so does the first render, but only after a refresh or a Back into the site.
    const restores = navigationType === 'POP' && (!first || documentLoadRestores());
    const saved = restores ? positions.get(keyRef.current) : undefined;
    if (saved === undefined) {
      if (pathChanged) window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    return restore(saved);
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Holds the page at `y` until it has been there with an unchanged height for a moment: sections
 * above can still be loading after `y` is first reachable, and would push the content down.
 * Gives up if the shopper takes over or time runs out.
 */
function restore(y: number) {
  const until = performance.now() + RESTORE_FOR_MS;
  const root = document.documentElement;
  // The browser's scroll anchoring would follow content that grows above; we place the page ourselves.
  root.style.overflowAnchor = 'none';
  let frame = 0;
  let height = 0;
  let steadySince = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    root.style.overflowAnchor = '';
    USER_INPUT.forEach((e) => window.removeEventListener(e, stop));
  };
  const step = (now: number) => {
    if (Math.abs(window.scrollY - y) >= 2) window.scrollTo({ top: y, behavior: 'instant' });
    const h = root.scrollHeight;
    if (h !== height || Math.abs(window.scrollY - y) >= 2) {
      height = h;
      steadySince = now;
    }
    if (now - steadySince > SETTLE_MS || now > until) return stop();
    frame = requestAnimationFrame(step);
  };
  USER_INPUT.forEach((e) => window.addEventListener(e, stop, { passive: true }));
  step(performance.now());
  return stop;
}

const USER_INPUT = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;
