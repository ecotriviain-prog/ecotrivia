import type { HeroSlide, MediaVariant } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useRef, useState } from 'react';
import { breakpoints } from '@/theme';
import { Icon } from '../icon';
import { MenuLink } from '../main-menu';
import { Arrow, Controls, Dot, PauseButton, Placeholder, Section, Slide, Track } from './HeroCarousel.style';

const AUTOPLAY_MS = 5500;

const srcSet = (variants: MediaVariant[]) => variants.map((v) => `${v.url} ${v.width}w`).join(', ');
const largest = (variants: MediaVariant[]) => variants[variants.length - 1];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Props {
  slides: HeroSlide[];
  /** Label for screen readers. */
  label?: string;
}

/**
 * Home-page banner carousel. Each slide has a desktop (3 : 1) and a phone (4 : 5) image;
 * the browser picks the image and size it needs. Swipe on touch screens; arrows, dots and
 * autoplay elsewhere. Autoplay pauses on hover, focus, touch, a hidden tab, or the pause
 * button, and is off for people who prefer reduced motion.
 */
export function HeroCarousel({ slides, label = 'Featured offers' }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const many = slides.length > 1;

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (i + slides.length) % slides.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [slides.length]);

  // The scroll position is the source of truth (works for swipes too).
  const onScroll = () => {
    const track = trackRef.current;
    if (track?.clientWidth) setIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  // Keep the current slide in place when the window is resized or rotated.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(() => track.scrollTo({ left: index * track.clientWidth }));
    ro.observe(track);
    return () => ro.disconnect();
  }, [index]);

  useEffect(() => {
    if (!many || paused || hovering || focused) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') goTo(index + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [many, paused, hovering, focused, index, goTo]);

  return (
    <Section
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setFocused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') goTo(index + 1);
        if (e.key === 'ArrowLeft') goTo(index - 1);
      }}
    >
      <Track ref={trackRef} onScroll={onScroll} onPointerDown={() => many && setPaused(true)}>
        {slides.map((s, i) => {
          const image = (
            <picture>
              <source media={`(max-width: ${breakpoints.sm}px)`} srcSet={srcSet(s.mobile)} sizes="100vw"
                width={largest(s.mobile).width} height={largest(s.mobile).height} />
              <img
                srcSet={srcSet(s.desktop)}
                sizes="(max-width: 1920px) 100vw, 1920px"
                src={largest(s.desktop).url}
                width={largest(s.desktop).width}
                height={largest(s.desktop).height}
                alt={s.altText}
                decoding="async"
                // The first banner is the biggest thing on the page: fetch it first.
                fetchPriority={i === 0 ? 'high' : 'low'}
                draggable={false}
              />
            </picture>
          );
          return (
            <Slide
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              inert={i !== index}
            >
              {s.linkUrl ? <MenuLink href={s.linkUrl}>{image}</MenuLink> : image}
            </Slide>
          );
        })}
      </Track>

      {many && (
        <>
          <Arrow type="button" $side="left" aria-label="Previous banner" onClick={() => goTo(index - 1)}>
            <Icon name="chevronLeft" size={24} />
          </Arrow>
          <Arrow type="button" $side="right" aria-label="Next banner" onClick={() => goTo(index + 1)}>
            <Icon name="chevronRight" size={24} />
          </Arrow>
          <Controls>
            <PauseButton
              type="button"
              aria-label={paused ? 'Play banners' : 'Pause banners'}
              onClick={() => setPaused((p) => !p)}
            >
              <Icon name={paused ? 'play' : 'pause'} size={14} />
            </PauseButton>
            {slides.map((s, i) => (
              <Dot
                key={s.id}
                type="button"
                aria-label={`Show banner ${i + 1}`}
                aria-current={i === index}
                onClick={() => goTo(i)}
              />
            ))}
          </Controls>
        </>
      )}
    </Section>
  );
}

export { Placeholder as HeroCarouselPlaceholder };
