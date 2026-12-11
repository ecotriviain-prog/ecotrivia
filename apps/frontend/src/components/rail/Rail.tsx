import { Children, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { IconButton } from '../icon-button';
import { Arrow, Dot, Dots, Frame, Slot, Track } from './Rail.style';

export interface RailPerView {
  /** Cards in view on computers (≥ 1201px). */
  lg: number;
  /** 901–1200px. */
  md: number;
  /** 601–900px. */
  sm: number;
  /** Phones (≤ 600px): a fraction shows the next card peeking in. */
  xs: number;
}

interface Props {
  children: ReactNode;
  /** Screen-reader name of the row, e.g. "Featured products". */
  label: string;
  perView?: RailPerView;
  /** Phones and tablets (no arrows there): a dot per card position under the row, the current one long. */
  dots?: boolean;
}

const DEFAULT: RailPerView = { lg: 4, md: 3, sm: 2.3, xs: 1.6 };

/**
 * A row that slides sideways: swipe on touch screens, arrow buttons on computers.
 * Cards snap into place; the arrows hide at either end.
 */
export function Rail({ children, label, perView = DEFAULT, dots }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const [pos, setPos] = useState({ at: 0, count: 1 });

  const measure = useCallback(() => {
    const t = track.current;
    if (!t) return;
    setEdges({ start: t.scrollLeft <= 2, end: t.scrollLeft + t.clientWidth >= t.scrollWidth - 2 });
    // One step = one card plus the gap; the last position is wherever the row stops scrolling.
    const first = t.firstElementChild as HTMLElement | null;
    const second = first?.nextElementSibling as HTMLElement | null;
    const step = first && second ? second.offsetLeft - first.offsetLeft : t.clientWidth;
    const max = t.scrollWidth - t.clientWidth;
    const count = max > 2 ? Math.round(max / step) + 1 : 1;
    const at = t.scrollLeft >= max - 2 ? count - 1 : Math.round(t.scrollLeft / step);
    setPos((p) => (p.at === at && p.count === count ? p : { at, count }));
  }, []);

  useEffect(() => {
    measure();
    const t = track.current;
    if (!t) return;
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    return () => ro.disconnect();
  }, [measure, children]);

  const page = (dir: 1 | -1) => {
    const t = track.current;
    if (!t) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollBy({ left: dir * t.clientWidth * 0.9, behavior: smooth ? 'smooth' : 'auto' });
  };

  return (
    <Frame>
      <Track ref={track} aria-label={label} onScroll={measure} $per={perView}>
        {Children.toArray(children).map((child, i) => <Slot key={i}>{child}</Slot>)}
      </Track>
      {!edges.start && (
        <Arrow $side="start">
          <IconButton icon="chevronLeft" variant="primary" aria-label={`Scroll ${label} back`} onClick={() => page(-1)} />
        </Arrow>
      )}
      {!edges.end && (
        <Arrow $side="end">
          <IconButton icon="chevronRight" variant="primary" aria-label={`Scroll ${label} forward`} onClick={() => page(1)} />
        </Arrow>
      )}
      {dots && pos.count > 1 && (
        <Dots aria-hidden>
          {Array.from({ length: pos.count }, (_, i) => <Dot key={i} $on={i === pos.at} />)}
        </Dots>
      )}
    </Frame>
  );
}
