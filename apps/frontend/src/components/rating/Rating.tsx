import { Icon } from '../icon';
import { Star, Stars, Value, Wrapper } from './Rating.style';

export function Rating({ value, count }: { value: number; count?: number }) {
  const full = Math.round(value);
  return (
    <Wrapper aria-label={`Rated ${value.toFixed(1)} out of 5${count !== undefined ? ` from ${count} reviews` : ''}`}>
      <Stars aria-hidden>
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} $on={i < full}>
            <Icon name="star" size={14} filled strokeWidth={1.2} />
          </Star>
        ))}
      </Stars>
      <Value aria-hidden>{value.toFixed(1)}</Value>
      {count !== undefined && <span aria-hidden>({count})</span>}
    </Wrapper>
  );
}
