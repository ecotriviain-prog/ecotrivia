import type { GuideCard as GuideCardData } from '@ecotrivia/shared-utility';
import { Icon } from '../icon';
import { srcSetOf } from '../product-image';
import { PATHS } from '@/router/paths';
import { Card, Meta, Photo } from './GuideCard.style';

/** Image widths on the guides grid: one column on phones, two on tablets, three after. */
const SIZES = '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 400px';

/** A guide in a grid: picture, category, title, summary and reading time; the whole card is the link. */
export function GuideCard({ guide, eager }: { guide: GuideCardData; eager?: boolean }) {
  const cover = guide.cover;
  return (
    <Card to={PATHS.guide(guide.slug)}>
      <Photo>
        {cover?.length ? (
          <img
            src={cover[Math.min(1, cover.length - 1)].url}
            srcSet={srcSetOf(cover)}
            sizes={SIZES}
            alt=""
            width={4}
            height={3}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
        ) : <Icon name="sprout" size={48} strokeWidth={1.2} />}
      </Photo>
      <div>
        {guide.category && <Meta>{guide.category.name}</Meta>}
        <h2>{guide.title}</h2>
        <p>{guide.summary}</p>
        <Meta>{guide.readMinutes} min read</Meta>
      </div>
    </Card>
  );
}
