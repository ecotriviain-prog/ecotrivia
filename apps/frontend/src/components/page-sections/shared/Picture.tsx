import type { MediaVariant } from '@ecotrivia/shared-utility';
import { srcSetOf } from '@/components';

interface Props {
  variants: MediaVariant[];
  /** Phone image (wide banners): used up to 600px wide. */
  mobile?: MediaVariant[];
  alt: string;
  sizes: string;
  className?: string;
}

/** A section picture: the browser picks the stored size it needs. */
export function Picture({ variants, mobile, alt, sizes, className }: Props) {
  const largest = variants[variants.length - 1];
  const img = (
    <img
      className={className}
      src={variants[Math.min(1, variants.length - 1)].url}
      srcSet={srcSetOf(variants)}
      sizes={sizes}
      width={largest.width}
      height={largest.height}
      alt={alt}
      loading="lazy"
      decoding="async"
    />
  );
  if (!mobile?.length) return img;
  return (
    <picture>
      <source media="(max-width: 600px)" srcSet={srcSetOf(mobile)} sizes="100vw" />
      {img}
    </picture>
  );
}
