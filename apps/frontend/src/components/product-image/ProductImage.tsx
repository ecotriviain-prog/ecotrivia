import type { MediaVariant, ProductPhoto } from '@ecotrivia/shared-utility';
import { Icon } from '../icon';
import { Placeholder } from './ProductImage.style';

export const srcSetOf = (variants: MediaVariant[]) => variants.map((v) => `${v.url} ${v.width}w`).join(', ');

interface Props {
  photo?: ProductPhoto;
  /** How wide the image shows, for the browser to pick a size, e.g. "(max-width: 600px) 50vw, 280px". */
  sizes: string;
  /** Overrides the photo's own alt text ("" for a decorative copy). */
  alt?: string;
  eager?: boolean;
  className?: string;
}

/** A square product photo from its stored sizes; a sprout placeholder when there is none. */
export function ProductImage({ photo, sizes, alt, eager, className }: Props) {
  if (!photo?.variants.length) {
    return (
      <Placeholder className={className} aria-hidden>
        <Icon name="sprout" size={64} strokeWidth={1.2} />
      </Placeholder>
    );
  }
  const largest = photo.variants[photo.variants.length - 1];
  return (
    <img
      className={className}
      src={photo.variants[Math.min(1, photo.variants.length - 1)].url}
      srcSet={srcSetOf(photo.variants)}
      sizes={sizes}
      width={largest.width}
      height={largest.height}
      alt={alt ?? photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      {...(eager && { fetchPriority: 'high' as const })}
    />
  );
}
