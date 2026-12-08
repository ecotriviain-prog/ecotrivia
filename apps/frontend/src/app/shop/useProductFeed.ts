import type { Paginated, Product } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface Feed {
  items: Product[];
  total: number;
  pageSize: number;
  /** Pages loaded so far (1, 2, … in order). */
  pages: number;
}

/** A link or refresh at ?page=N loads pages 1…N, up to this many. */
const MAX_PAGES_AT_ONCE = 8;
const CACHE_SIZE = 12;
const CACHE_TTL_MS = 5 * 60_000;

/**
 * Lists already scrolled through, by query, so Back from a product shows them at once
 * (and the scroll position can be restored) instead of loading page 1 again.
 */
const cache = new Map<string, { feed: Feed; at: number }>();

/** Forget every list, e.g. after admin edits to products. */
export const clearProductFeeds = () => cache.clear();

function cached(key: string): Feed | undefined {
  const hit = cache.get(key);
  if (!hit || Date.now() - hit.at > CACHE_TTL_MS) return undefined;
  return hit.feed;
}

function remember(key: string, feed: Feed) {
  cache.delete(key);
  cache.set(key, { feed, at: Date.now() });
  if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value!);
}

/** Adds a page to the list, skipping any product already shown (the catalogue may change while browsing). */
function append(items: Product[], more: Product[]) {
  const seen = new Set(items.map((p) => p.id));
  return [...items, ...more.filter((p) => !seen.has(p.id))];
}

interface Options {
  /** Everything that picks the products except the page; a new key starts the list again. */
  key: string;
  fetchPage: (page: number) => Promise<Paginated<Product>>;
  /** The page in the URL when this key was opened: load up to it. */
  startPage: number;
  /** Keep showing the old products (faded) while a new key loads, instead of skeletons. */
  keepPrevious: boolean;
  /** Called after another page is added, to keep ?page= in the URL. */
  onPage: (page: number) => void;
}

/**
 * The products of a collection as one growing list: the first page(s) on open, then a page more
 * each time loadMore() is called (by the scroll sentinel or the "Load more" button).
 */
export function useProductFeed({ key, fetchPage, startPage, keepPrevious, onPage }: Options) {
  const [feed, setFeed] = useState<Feed | undefined>(() => cached(key));
  const [feedKey, setFeedKey] = useState<string | undefined>(() => (cached(key) ? key : undefined));
  const [error, setError] = useState<Error>();
  const [moreError, setMoreError] = useState<Error>();
  const [loadingMore, setLoadingMore] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Latest values for callbacks, without restarting effects.
  const live = useRef({ key, fetchPage, startPage, keepPrevious, onPage, feed });
  live.current = { key, fetchPage, startPage, keepPrevious, onPage, feed };
  const busy = useRef(false);
  const feedKeyRef = useRef(feedKey);
  feedKeyRef.current = feedKey;

  useEffect(() => {
    setError(undefined);
    setMoreError(undefined);
    const hit = cached(key);
    if (hit) {
      setFeed(hit);
      setFeedKey(key);
      return;
    }
    if (!live.current.keepPrevious) setFeed(undefined);

    let active = true;
    (async () => {
      const { fetchPage: get, startPage: upTo } = live.current;
      const first = await get(1);
      const last = Math.min(Math.max(1, upTo), Math.ceil(first.total / first.pageSize) || 1, MAX_PAGES_AT_ONCE);
      const rest = await Promise.all(Array.from({ length: last - 1 }, (_, i) => get(i + 2)));
      let items = first.items;
      rest.forEach((r) => { items = append(items, r.items); });
      return { items, total: first.total, pageSize: first.pageSize, pages: last };
    })()
      .then((next) => {
        if (!active) return;
        remember(key, next);
        setFeed(next);
        setFeedKey(key);
      })
      .catch((e: Error) => active && setError(e));
    return () => { active = false; };
  }, [key, attempt]);

  const current = feedKey === key ? feed : undefined;
  const hasMore = !!current && current.pages * current.pageSize < current.total;

  const loadMore = useCallback(async () => {
    const { feed: f, key: k, fetchPage: get } = live.current;
    if (busy.current || !f || feedKeyRef.current !== k || f.pages * f.pageSize >= f.total) return;
    busy.current = true;
    setLoadingMore(true);
    setMoreError(undefined);
    try {
      const page = f.pages + 1;
      const res = await get(page);
      if (live.current.key !== k) return; // the shopper changed filters meanwhile
      const next = { items: append(f.items, res.items), total: res.total, pageSize: res.pageSize, pages: page };
      remember(k, next);
      setFeed(next);
      live.current.onPage(page);
    } catch (e) {
      if (live.current.key === k) setMoreError(e as Error);
    } finally {
      busy.current = false;
      setLoadingMore(false);
    }
  }, []);

  return {
    /** The list for the current key; undefined until it has loaded. */
    feed: current,
    /** What to draw: the current list, or the previous one (faded) while the new one loads. */
    shown: current ?? feed,
    /** A new list is on its way (the shown one, if any, is out of date). */
    refreshing: !current && !error,
    error,
    retry: () => setAttempt((n) => n + 1),
    hasMore,
    loadingMore,
    moreError,
    loadMore,
  };
}
