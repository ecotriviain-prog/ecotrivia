import { RefObject, useEffect, useRef, useState } from 'react';

/**
 * True once the element has come within `ahead` of the screen, and stays true: for loading a
 * section's data just before the shopper scrolls to it. Without IntersectionObserver it is true at once.
 */
export function useInView<T extends Element>(ahead = '600px'): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (seen || !el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: `${ahead} 0px ${ahead} 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, ahead]);

  return [ref, seen];
}
