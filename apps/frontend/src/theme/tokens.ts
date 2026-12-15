export const space = {
  xxs: '4px',
  xs: '8px',
  sm: '12px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px',
  xxxl: '64px',
  huge: '96px',
} as const;

/** Buttons, inputs and icon buttons are square-cornered; cards and panels are rounded. */
export const radius = {
  none: '0',
  xs: '2px',
  sm: '6px',
  md: '12px',
  lg: '24px',
  pill: '999px',
} as const;

export const shadow = {
  sm: '0 1px 2px rgba(24, 29, 25, 0.06)',
  md: '0 8px 24px rgba(24, 29, 25, 0.08)',
  lg: '0 16px 40px rgba(24, 29, 25, 0.12)',
} as const;

export const layout = {
  maxWidth: '1240px',
  /** Top row of the header (logo, search, icons). */
  headerHeight: '76px',
  /** Whole sticky header on desktop (top row + menu bar): offset for sticky sidebars. */
  headerTotalHeight: '125px',
  gutter: '24px',
} as const;

export const breakpoints = { sm: 600, md: 900, lg: 1200 } as const;

/** Usage: `${media.md} { ... }` — applies at and below the breakpoint. */
export const media = {
  sm: `@media (max-width: ${breakpoints.sm}px)`,
  md: `@media (max-width: ${breakpoints.md}px)`,
  lg: `@media (max-width: ${breakpoints.lg}px)`,
  /** A phone held sideways: wide but short. Full-screen pages (the 3D store) compact their controls. */
  phoneLandscape: '@media (orientation: landscape) and (max-height: 500px)',
} as const;

export const transition = {
  fast: '120ms ease',
  base: '200ms ease',
} as const;

export const zIndex = { header: 20, overlay: 30 } as const;
