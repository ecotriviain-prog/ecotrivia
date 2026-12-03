import { formatPrice } from '@ecotrivia/shared-utility';
import { Current, Discount, Original, Wrapper } from './PriceTag.style';

interface Props {
  price: number;
  compareAtPrice?: number;
  size?: 'md' | 'lg';
}

export function PriceTag({ price, compareAtPrice, size = 'md' }: Props) {
  const onSale = compareAtPrice !== undefined && compareAtPrice > price;
  return (
    <Wrapper>
      <Current $size={size}>{formatPrice(price)}</Current>
      {onSale && (
        <>
          <Original>{formatPrice(compareAtPrice)}</Original>
          <Discount>{Math.round((1 - price / compareAtPrice) * 100)}% off</Discount>
        </>
      )}
    </Wrapper>
  );
}
