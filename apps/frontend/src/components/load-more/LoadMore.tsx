import { useEffect, useRef } from 'react';
import { Button } from '../button';
import { ProgressBar } from '../progress-bar';
import { Bar, Count, Problem, Sentinel, Wrapper } from './LoadMore.style';

interface Props {
  shown: number;
  total: number;
  /** "product" → "Showing 24 of 57 products". */
  noun: string;
  hasMore: boolean;
  loading: boolean;
  error?: Error;
  onLoadMore: () => void;
  /** Start loading this far before the end comes into view. */
  ahead?: string;
  /** Load by itself on scroll (default). Off for lists with more of the page below them. */
  auto?: boolean;
}

/**
 * The end of a growing list: "Showing 24 of 57", a progress bar and a "Load more" button.
 * The next page loads by itself as the end scrolls near; the button is there for keyboards,
 * and to try again after an error (no automatic retries then).
 */
export function LoadMore({ shown, total, noun, hasMore, loading, error, onLoadMore, ahead = '900px', auto: autoLoad = true }: Props) {
  const sentinel = useRef<HTMLDivElement>(null);
  const onLoadRef = useRef(onLoadMore);
  onLoadRef.current = onLoadMore;
  const auto = autoLoad && hasMore && !loading && !error;

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !auto || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && onLoadRef.current(), { rootMargin: `0px 0px ${ahead} 0px` });
    io.observe(el);
    return () => io.disconnect();
  }, [auto, ahead]);

  if (!total) return null;
  const plural = total === 1 ? noun : `${noun}s`;
  return (
    <Wrapper>
      <Sentinel ref={sentinel} aria-hidden />
      <Count aria-live="polite">Showing {shown} of {total} {plural}</Count>
      <Bar><ProgressBar value={(shown / total) * 100} label={`${shown} of ${total} ${plural} shown`} /></Bar>
      {error && <Problem role="alert">Couldn't load more {plural}. {error.message}</Problem>}
      {hasMore && (
        <Button variant="outlined" onClick={onLoadMore} disabled={loading}>
          {loading ? 'Loading…' : error ? 'Try again' : `Load more ${plural}`}
        </Button>
      )}
    </Wrapper>
  );
}
