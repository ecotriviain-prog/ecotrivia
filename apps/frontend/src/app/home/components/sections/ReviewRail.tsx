import type { HomeSection } from '@ecotrivia/shared-utility';
import { Icon, Rail } from '@/components';
import { Quote, Review, Stars, Who } from './ReviewRail.style';
import { SectionShell } from './shared/SectionShell';

/** REVIEWS: customer quotes with stars, name and city. */
export function ReviewRail({ section }: { section: HomeSection }) {
  const reviews = section.items.filter((i) => i.text && i.title);
  if (!reviews.length) return null;
  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle}>
      <Rail label={section.title ?? 'Reviews'} perView={{ lg: 4, md: 3, sm: 2.2, xs: 1.2 }}>
        {reviews.map((r, k) => (
          <Review key={r.id} $alt={k % 2 === 1}>
            {r.rating && (
              <Stars aria-label={`${r.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, s) => (
                  <Icon key={s} name="star" size={20} filled={s < r.rating!} strokeWidth={1.4} />
                ))}
              </Stars>
            )}
            <Quote>“{r.text}”</Quote>
            <Who>
              <strong>{r.title}</strong>
              {r.city && <span>{r.city}</span>}
            </Who>
          </Review>
        ))}
      </Rail>
    </SectionShell>
  );
}
