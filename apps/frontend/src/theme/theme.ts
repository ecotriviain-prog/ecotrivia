import { colors } from './colors';
import { palette } from './palette';
import { breakpoints, layout, radius, shadow, space, transition, zIndex } from './tokens';
import { fonts, typeScale } from './typography';

export const theme = {
  palette,
  colors,
  fonts,
  typeScale,
  space,
  radius,
  shadow,
  layout,
  breakpoints,
  transition,
  zIndex,
} as const;

export type AppTheme = typeof theme;
