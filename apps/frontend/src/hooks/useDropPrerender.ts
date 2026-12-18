import { useEffect } from 'react';

/**
 * The server sends each page with a plain-HTML copy of its content (#prerender, before #root) for
 * search engines and for something to read while the app loads. Layouts that draw a whole page call
 * this: once they're on screen, the copy goes.
 */
export function useDropPrerender() {
  useEffect(() => {
    document.getElementById('prerender')?.remove();
  }, []);
}
