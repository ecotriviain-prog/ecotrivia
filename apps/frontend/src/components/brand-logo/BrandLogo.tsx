import { LogoImage } from './BrandLogo.style';

/**
 * Web-sized WebP copies of the brand artwork in /public/brand (originals: logo.png, logo-mark.png,
 * kept for links from outside). The browser picks the smaller file unless the screen needs more.
 */
const SOURCES = {
  full: { src: '/brand/logo-400.webp', srcSet: '/brand/logo-200.webp 200w, /brand/logo-400.webp 400w', ratio: 400 / 185 },
  mark: { src: '/brand/logo-mark-256.webp', srcSet: '/brand/logo-mark-128.webp 128w, /brand/logo-mark-256.webp 256w', ratio: 1 },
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
  const { src, srcSet, ratio } = SOURCES[variant];
  const width = Math.round(height * ratio);
  return (
    <LogoImage
      src={src}
      srcSet={srcSet}
      sizes={`${width}px`}
      alt={BRAND_NAME}
      height={height}
      width={width}
      $height={height}
      className={className}
      decoding="async"
    />
  );
}
