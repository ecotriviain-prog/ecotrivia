import type { Review, ReviewPhoto } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { Icon, Modal } from '@/components';
import { Card, Meta, Photos, Verified, Zoom } from './ReviewsSection.style';
import { Stars } from './Stars';

const DATE = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const small = (p: ReviewPhoto) => p.variants[0]?.url;
const large = (p: ReviewPhoto) => p.variants[p.variants.length - 1]?.url;

/** One review: stars, title, text, photos (tap to enlarge), name and date. */
export function ReviewCard({ review: r }: { review: Review }) {
  const [zoom, setZoom] = useState<number>();
  const paragraphs = r.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <Card>
      <Stars value={r.rating} />
      {r.title && <h3>{r.title}</h3>}
      {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      {r.photos.length > 0 && (
        <Photos>
          {r.photos.map((p, i) => (
            <button key={p.id} type="button" onClick={() => setZoom(i)} aria-label={`Open photo ${i + 1} from ${r.authorName}`}>
              <img src={small(p)} alt="" loading="lazy" />
            </button>
          ))}
        </Photos>
      )}
      <Meta>
        <strong>{r.authorName}</strong>
        <Verified><Icon name="check" size={14} /> Verified buyer</Verified>
        <time dateTime={r.createdAt}>{DATE.format(new Date(r.createdAt))}</time>
      </Meta>
      <Modal open={zoom !== undefined} onClose={() => setZoom(undefined)} size="lg" labelledBy={`zoom-${r.id}`}>
        {zoom !== undefined && r.photos[zoom] && (
          <Zoom>
            <h2 id={`zoom-${r.id}`}>Photo from {r.authorName}</h2>
            <img src={large(r.photos[zoom])} alt={`Photo ${zoom + 1} from ${r.authorName}'s review`} />
          </Zoom>
        )}
      </Modal>
    </Card>
  );
}
