import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A small shared cache for storefront data (categories, banners, sections, products …).
 *
 * - One request per key at a time: components asking for the same data share it.
 * - Cached data shows at once when a page is opened again (no spinner, and Back can restore
 *   the scroll position); if it is older than `staleMs` it is refreshed in the background.
 * - Errors are not cached: the next visit tries again.
 * Only for data that is the same for every shopper: not carts, orders or accounts.
 */

interface Entry {
  data?: unknown;
  at: number;
  promise?: Promise<unknown>;
  listeners: Set<() => void>;
}

const store = new Map<string, Entry>();
const MAX_ENTRIES = 120;
const DEFAULT_STALE_MS = 60_000;

function entry(key: string): Entry {
  let e = store.get(key);
  if (!e) {
    e = { at: 0, listeners: new Set() };
    store.set(key, e);
    // Forget the oldest entries nobody is showing.
    for (const [k, old] of store) {
      if (store.size <= MAX_ENTRIES) break;
      if (!old.listeners.size && !old.promise) store.delete(k);
    }
  }
  return e;
}

/** Fetches `key` (or joins the request already on its way) and stores the result. */
export function fetchQuery<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const e = entry(key);
  e.promise ??= fn()
    .then((data) => {
      e.data = data;
      e.at = Date.now();
      e.listeners.forEach((l) => l());
      return data;
    })
    .finally(() => {
      e.promise = undefined;
    });
  return e.promise as Promise<T>;
}

/**
 * Fills the cache with the data the server put in the page (<script id="initial-data">, keyed like
 * useQuery): the first page draws at once instead of waiting for those requests. Counted as just
 * fetched, so it's refreshed as usual once older than a query's staleMs. Call once, before rendering.
 */
export function seedInitialData() {
  const el = document.getElementById('initial-data');
  if (!el?.textContent) return;
  try {
    const data = JSON.parse(el.textContent) as Record<string, unknown>;
    for (const [key, value] of Object.entries(data)) {
      const e = entry(key);
      if (e.data === undefined) Object.assign(e, { data: value, at: Date.now() });
    }
  } catch {
    // A broken copy only means the app fetches as it always has.
  }
  el.remove();
}

/** The cached value, if any. */
export const peekQuery = <T>(key: string): T | undefined => store.get(key)?.data as T | undefined;

/**
 * Drops cached data whose key starts with `prefix` (everything when empty), e.g. after an admin
 * edit. Pages showing it keep their copy and fetch afresh next time.
 */
export function invalidateQueries(prefix = '') {
  for (const k of [...store.keys()]) if (k.startsWith(prefix)) store.delete(k);
}

interface State<T> {
  key: string | null;
  data?: T;
  error?: Error;
}

/**
 * `data` for `key`, from the cache when there is one. Pass `null` as the key to wait
 * (e.g. until a section scrolls near). `fn` is read when a fetch starts, so it needn't be stable.
 */
export function useQuery<T>(key: string | null, fn: () => Promise<T>, { staleMs = DEFAULT_STALE_MS } = {}) {
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const [state, setState] = useState<State<T>>(() => ({ key, data: key ? peekQuery<T>(key) : undefined }));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key) return;
    let active = true;
    const e = entry(key);
    const sync = () => active && setState({ key, data: e.data as T });
    e.listeners.add(sync);
    if (e.data !== undefined) sync();
    if (e.data === undefined || Date.now() - e.at > staleMs) {
      fetchQuery(key, () => fnRef.current()).catch((error: Error) => {
        // Keep what's on screen if a background refresh fails.
        if (active) setState((s) => ({ key, data: s.key === key ? s.data : undefined, error }));
      });
    }
    return () => {
      active = false;
      e.listeners.delete(sync);
    };
  }, [key, staleMs, attempt]);

  // Right after the key changes (before the effect runs) show what the cache has for the new key.
  const current = state.key === key;
  const data = current ? state.data : key ? peekQuery<T>(key) : undefined;
  const error = current ? state.error : undefined;
  const retry = useCallback(() => {
    setState((s) => ({ ...s, error: undefined }));
    setAttempt((n) => n + 1);
  }, []);
  return { data, error, loading: !!key && data === undefined && !error, retry };
}
