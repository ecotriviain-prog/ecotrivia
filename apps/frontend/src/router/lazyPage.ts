import type { ComponentType } from 'react';

const RELOADED_AT = 'ecotrivia:chunk-reload';

/** Where the router is heading: the address bar still shows the old page while code loads. */
let destination: () => string | undefined = () => undefined;
export const trackDestination = (fn: () => string | undefined) => {
  destination = fn;
};

/**
 * Loads a page's code. After a new deploy, a tab opened earlier asks for files that no longer
 * exist: load the page being opened afresh, once, to pick up the new version instead of an
 * error. If it fails again soon after (offline, server down), the route's error screen shows.
 */
async function importOrReload<M>(load: () => Promise<M>): Promise<M> {
  try {
    const mod = await load();
    sessionStorage.removeItem(RELOADED_AT);
    return mod;
  } catch (err) {
    const last = Number(sessionStorage.getItem(RELOADED_AT));
    if (!last || Date.now() - last > 10_000) {
      sessionStorage.setItem(RELOADED_AT, String(Date.now()));
      const to = destination();
      if (to) window.location.assign(to);
      else window.location.reload();
      return new Promise<M>(() => {}); // the page is reloading
    }
    throw err;
  }
}

/**
 * A route's `lazy` for a page module: `lazy: page(() => import('@/app/shop'), (m) => m.ShopPage)`.
 * The page's code is fetched the first time the route is visited (or prefetched with `load`).
 */
export function page<M>(load: () => Promise<M>, pick: (mod: M) => ComponentType) {
  return async () => ({ Component: pick(await importOrReload(load)) });
}
