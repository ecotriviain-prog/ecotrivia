import type { PhotoCredit as Credited, ProductPhoto } from '@ecotrivia/shared-utility';
import { useEffect, useRef, useState } from 'react';
import { IconButton, ProductImage } from '@/components';
import { Arrow, Credit, Dot, Dots, Root, Slide, Stage, Thumb, ThumbColumn, Thumbs, Track } from './Gallery.style';

interface Props {
  photos: ProductPhoto[];
  /** Product name, for labels. */
  name: string;
  /** Show this photo whenever `jumpKey` changes (e.g. the chosen variant's photo). */
  jumpTo?: number;
  jumpKey?: string;
}

/**
 * Big square photo. Swipe on phones (with dots); a column of thumbnails beside it on larger screens.
 * Back / next arrows on the photo itself; they wrap round (next from the last photo shows the first).
 */
export function Gallery({ photos, name, jumpTo, jumpKey }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  // Follow the swipe: whichever slide is mostly in view is the current one.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || photos.length < 2) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(Number((e.target as HTMLElement).dataset.index))),
      { root: track, threshold: 0.6 },
    );
    track.querySelectorAll('[data-index]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [photos]);

  const show = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
    setCurrent(i);
  };

  // A newly chosen variant brings its own photo to the front.
  const first = useRef(true);
  useEffect(() => {
    const track = trackRef.current;
    if (jumpTo === undefined || !track || jumpTo >= photos.length) return;
    track.scrollTo({ left: jumpTo * track.clientWidth, behavior: first.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    setCurrent(jumpTo);
    first.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpKey]);

  if (!photos.length) {
    return (
      <Root>
        <Stage><Track><Slide><ProductImage sizes="(max-width: 900px) 100vw, 600px" /></Slide></Track></Stage>
      </Root>
    );
  }

  return (
    <Root $thumbs={photos.length > 1} aria-roledescription="carousel" aria-label={`Photos of ${name}`}>
      <Stage>
      <Track ref={trackRef} tabIndex={photos.length > 1 ? 0 : -1} aria-label={photos.length > 1 ? 'Swipe or scroll for more photos' : undefined}>
        {photos.map((p, i) => (
          <Slide
            key={i}
            data-index={i}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${photos.length}`}
            {...(i !== current && { inert: true })}
          >
            {/* The server preloads the first photo with these sizes (backend seo SIZES.productPage): change both together. */}
            <ProductImage photo={p} sizes="(max-width: 900px) 100vw, 600px" eager={i === 0} />
          </Slide>
        ))}
      </Track>
      {photos.length > 1 && (
        <>
          <Arrow $side="prev">
            <IconButton icon="chevronLeft" aria-label="Previous photo" onClick={() => show((current - 1 + photos.length) % photos.length)} />
          </Arrow>
          <Arrow $side="next">
            <IconButton icon="chevronRight" aria-label="Next photo" onClick={() => show((current + 1) % photos.length)} />
          </Arrow>
        </>
      )}
      </Stage>

      {photos.length > 1 && (
        <>
          <Dots aria-hidden>
            {photos.map((_, i) => <Dot key={i} $on={i === current} />)}
          </Dots>
          <ThumbColumn>
            <Thumbs role="group" aria-label="Choose a photo">
              {photos.map((p, i) => (
                <Thumb key={i} type="button" aria-label={`Show photo ${i + 1}: ${p.alt}`} aria-current={i === current} onClick={() => show(i)}>
                  <ProductImage photo={p} sizes="96px" alt="" />
                </Thumb>
              ))}
            </Thumbs>
          </ThumbColumn>
        </>
      )}
      {photos[current]?.credit && <PhotoCredit credit={photos[current].credit!} />}
    </Root>
  );
}

/** "Photo: H. Zell · CC BY-SA 3.0", linking to the photo's source page and its licence (required by the licence). */
function PhotoCredit({ credit }: { credit: Credited }) {
  return (
    <Credit>
      Photo:{' '}
      <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">{credit.author}</a>
      {' · '}
      {credit.licenseUrl ? <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer license">{credit.license}</a> : credit.license}
    </Credit>
  );
}
