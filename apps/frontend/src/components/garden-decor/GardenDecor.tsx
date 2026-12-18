import { ReactNode } from 'react';
import { palette } from '@/theme';
import { Corner, Corners, Ground, GroundLeaves, Hills, Line } from './GardenDecor.style';

/**
 * Real leaf photos (cut-outs from Wikimedia Commons, credited on /photo-credits) for the
 * cart, checkout and order pages. Everything here is decoration: hidden from screen readers.
 */
export const DECOR = {
  corner: '/decor/leaves-corner.webp',
  groundLeft: '/decor/leaves-ground-left.webp',
  groundRight: '/decor/leaves-ground-right.webp',
  leaf: '/decor/leaf.webp',
  cartHero: '/decor/cart-hero-1800.webp',
  cartHeroSmall: '/decor/cart-hero-900.webp',
} as const;

/**
 * Leafy branches in the top corners of the window, behind the page (wide screens only).
 * `top` keeps them below the page's header: the short checkout header by default.
 */
export function GardenCorners({ top = 80 }: { top?: number }) {
  return (
    <Corners aria-hidden>
      <Corner src={DECOR.corner} alt="" $at="tl" style={{ top }} />
      <Corner src={DECOR.corner} alt="" $at="tr" style={{ top }} />
    </Corners>
  );
}

/** Soft green hills with real leaves at both ends; children (a script line) sit in the middle. */
export function GardenGround({ children }: { children?: ReactNode }) {
  return (
    <Ground>
      <Hills aria-hidden viewBox="0 0 1440 200" preserveAspectRatio="none">
        <defs>
          <linearGradient id="gg-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={palette.primary[90]} stopOpacity="0.9" />
            <stop offset="1" stopColor={palette.primary[80]} stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="gg-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={palette.primary[80]} stopOpacity="0.8" />
            <stop offset="1" stopColor={palette.primary[60]} stopOpacity="0.75" />
          </linearGradient>
        </defs>
        <path d="M0 110C220 60 420 70 640 104S1080 150 1440 84V200H0z" fill="url(#gg-back)" />
        <path d="M0 150C260 112 520 120 760 146S1180 172 1440 132V200H0z" fill="url(#gg-front)" />
      </Hills>
      <GroundLeaves src={DECOR.groundLeft} alt="" aria-hidden loading="lazy" $side="left" />
      <GroundLeaves src={DECOR.groundRight} alt="" aria-hidden loading="lazy" $side="right" />
      {children && <Line>{children}</Line>}
    </Ground>
  );
}
