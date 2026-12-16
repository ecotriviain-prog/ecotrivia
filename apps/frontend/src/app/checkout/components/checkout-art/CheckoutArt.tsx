import { useTheme } from 'styled-components';
import { DECOR } from '@/components';
import { palette } from '@/theme';

/** Height over width of /decor/leaf.webp. */
const LEAF_RATIO = 317 / 500;

/**
 * Small illustrations for checkout and the order page (parcel, shield, success tick), dressed with
 * the real leaf photo. All decorative: hidden from screen readers, coloured from the theme.
 */

/** The real leaf photo (stem at the lower left), centred on (x, y), w wide, turned r degrees. */
function Leaf({ x, y, w, r = 0, flip = false }: { x: number; y: number; w: number; r?: number; flip?: boolean }) {
  const h = w * LEAF_RATIO;
  return (
    <image
      href={DECOR.leaf}
      x={-w / 2}
      y={-h / 2}
      width={w}
      height={h}
      transform={`translate(${x} ${y}) rotate(${r})${flip ? ' scale(-1 1)' : ''}`}
    />
  );
}

/** A cardboard parcel with a sprig behind it (shipping). */
export function ParcelArt({ size = 120 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <svg aria-hidden viewBox="0 0 160 150" width={size} height={size * 0.94}>
      <ellipse cx="80" cy="140" rx="58" ry="7" fill={colors.primaryStrong} opacity={0.12} />
      <Leaf x={128} y={44} w={56} r={-50} /><Leaf x={142} y={58} w={44} r={10} />
      <path d="M80 40 135 62v58l-55 22-55-22V62z" fill={palette.tertiary[60]} />
      <path d="M80 40 135 62 80 84 25 62z" fill={palette.tertiary[90]} />
      <path d="M80 84v58l-55-22V62z" fill={palette.tertiary[50]} />
      <path d="M52 51 107 73v14l-10 4V77L42 55z" fill={palette.tertiary[90]} />
      <path d="M35 98l18 7M35 106l12 5" stroke={palette.tertiary[95]} strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}

/** A green shield with a lock in front of a card (payment step). */
export function ShieldArt({ size = 150 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <svg aria-hidden viewBox="0 0 180 150" width={size} height={size * 0.83}>
      <Leaf x={22} y={112} w={52} r={-140} flip /><Leaf x={34} y={122} w={44} r={-20} />
      <rect x="10" y="62" width="104" height="66" rx="10" fill={palette.primary[40]} transform="rotate(-12 62 95)" />
      <rect x="10" y="80" width="104" height="12" fill={colors.primaryStrong} transform="rotate(-12 62 95)" />
      <rect x="24" y="106" width="34" height="8" rx="4" fill={palette.primary[90]} transform="rotate(-12 62 95)" />
      <path d="M112 18 152 32v34c0 28-17 46-40 56-23-10-40-28-40-56V32z" fill={colors.primary} />
      <path d="M112 26 144 37v29c0 23-13 38-32 47z" fill={colors.surface} opacity={0.12} />
      <rect x="98" y="62" width="28" height="24" rx="5" fill={colors.surface} />
      <path d="M104 62v-7a8 8 0 0 1 16 0v7" stroke={colors.surface} strokeWidth={5} fill="none" />
      <circle cx="112" cy="73" r="3.5" fill={colors.primary} />
      <Leaf x={156} y={36} w={40} r={-30} />
    </svg>
  );
}

/** Big green tick in a circle with leaves around it (order placed). */
export function SuccessArt({ size = 150 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <svg aria-hidden viewBox="0 0 200 170" width={size} height={size * 0.85}>
      <Leaf x={46} y={122} w={70} r={20} flip />
      <Leaf x={40} y={98} w={54} r={-20} flip />
      <Leaf x={154} y={122} w={70} r={-20} />
      <Leaf x={160} y={98} w={54} r={20} />
      <Leaf x={64} y={34} w={36} r={-30} flip />
      <Leaf x={138} y={30} w={36} r={30} />
      <circle cx="100" cy="88" r="56" fill={colors.primary} />
      <circle cx="100" cy="88" r="56" fill="none" stroke={palette.primary[90]} strokeWidth={6} opacity={0.5} />
      <path d="M74 89l18 18 36-38" stroke={colors.surface} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="34" cy="70" r="4" fill={palette.primary[60]} /><circle cx="170" cy="66" r="3" fill={palette.primary[60]} /><circle cx="150" cy="150" r="3" fill={palette.primary[50]} />
    </svg>
  );
}
