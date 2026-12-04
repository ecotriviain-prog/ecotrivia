import { Icon } from '@/components';
import { StarRow } from './ReviewsSection.style';

/** Five stars filled to the nearest whole star (decorative: the number is shown next to it). */
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  const full = Math.round(value);
  return (
    <StarRow aria-label={`${value.toFixed(1)} out of 5 stars`} role="img">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} data-on={i < full || undefined}><Icon name="star" size={size} filled={i < full} strokeWidth={1.2} /></span>
      ))}
    </StarRow>
  );
}
