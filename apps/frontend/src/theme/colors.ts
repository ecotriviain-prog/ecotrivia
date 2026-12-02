import { palette } from './palette';

const { primary, secondary, tertiary, neutral, error } = palette;

/** Semantic colour roles. Components use these, never raw hex values. */
export const colors = {
  // Primary — brand green
  primary: primary[30],
  primaryStrong: primary[20],
  primaryHover: primary[10],
  onPrimary: primary[100],
  primaryContainer: primary[90],
  onPrimaryContainer: primary[10],

  // Secondary — sage
  secondary: secondary[70],
  secondaryStrong: secondary[40],
  onSecondary: secondary[10],
  secondaryContainer: secondary[90],
  secondaryContainerHover: secondary[80],
  onSecondaryContainer: secondary[10],

  // Tertiary — terracotta
  tertiary: tertiary[60],
  tertiaryStrong: tertiary[30],
  tertiaryDeep: tertiary[20],
  onTertiary: tertiary[100],
  tertiaryContainer: tertiary[90],
  onTertiaryContainer: tertiary[10],

  // Neutral surfaces & text
  background: neutral[98],
  surface: neutral[100],
  surfaceContainer: neutral[95],
  surfaceContainerHigh: neutral[90],
  inverseSurface: neutral[25],
  onInverseSurface: neutral[95],
  text: neutral[10],
  textSecondary: neutral[30],
  textMuted: neutral[50],
  textOnDark: neutral[95],
  outline: neutral[80],
  outlineVariant: neutral[90],
  outlineStrong: neutral[50],

  // Status
  error: error[40],
  errorContainer: error[90],
  success: primary[40],
  warning: tertiary[40],
  rating: tertiary[60],
} as const;
