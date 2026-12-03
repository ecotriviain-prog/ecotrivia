import { LogoImage } from './BrandLogo.style';

/** Web-sized copies of the brand artwork in /public (originals: logo.png, fevicon.png). */
const SOURCES = {
  full: { src: '/brand/logo.png', ratio: 400 / 185 },
  mark: { src: '/brand/logo-mark.png', ratio: 1 },
} as const;

export const BRAND_NAME = 'EcoTrivia';

interface Props {
  /** `full` = oval wordmark, `mark` = round "E" badge. */
  variant?: keyof typeof SOURCES;
  /** Rendered height in px; width follows the artwork's aspect ratio. */
  height?: number;
  className?: string;
}

export function BrandLogo({ variant = 'full', height = 48, className }: Props) {
  const { src, ratio } = SOURCES[variant];
  return (
    <LogoImage
      src={src}
      alt={BRAND_NAME}
      height={height}
      width={Math.round(height * ratio)}
      $height={height}
      className={className}
      decoding="async"
    />
  );
}
