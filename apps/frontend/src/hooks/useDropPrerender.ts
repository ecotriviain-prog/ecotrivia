import { useEffect } from 'react';

/** How long the loading cover takes to fade out (matches #prerender.pr-leaving on the server). */
const LEAVE_MS = 450;

/**
 * The server sends each page with a plain-HTML copy of its content (#prerender, before #root) for
 * search engines, covered for shoppers by a loading screen with the logo. Layouts that draw a whole
 * page call this: once they're on screen, the layer fades out (the logo shrinking) and goes.
 */
export function useDropPrerender() {
  useEffect(() => {
    const layer = document.getElementById('prerender');
    if (!layer || layer.classList.contains('pr-leaving')) return;
    // The copy is a layer over the page: let clicks reach the app while it fades.
    layer.style.pointerEvents = 'none';
    layer.classList.add('pr-leaving');
    window.setTimeout(() => layer.remove(), LEAVE_MS);
  }, []);
}
