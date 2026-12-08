/**
 * Storefront pages that load separately from the home page. Once the first page has finished
 * loading and the browser is idle, they are fetched in the background, so the first click on a
 * category or product doesn't wait for code.
 */
export const storefront = {
  shop: () => import('@/app/shop'),
  product: () => import('@/app/product-details'),
  cart: () => import('@/app/cart'),
  checkout: () => import('@/app/checkout'),
};

let started = false;

export function prefetchStorefront() {
  if (started) return;
  started = true;
  const run = () => Object.values(storefront).forEach((load) => load().catch(() => {}));
  const idle = () => ('requestIdleCallback' in window ? window.requestIdleCallback(run, { timeout: 4000 }) : setTimeout(run, 1500));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}
