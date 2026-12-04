import { formatPrice } from '@ecotrivia/shared-utility';
import { Current, Discount, From, Original, Wrapper } from './PriceTag.style';

interface Props {
  price: number;
  compareAtPrice?: number;
  size?: 'md' | 'lg';
  /** Shows "from" before the price (product with options at different prices). */
  from?: boolean;
}

export function PriceTag({ price, compareAtPrice, size = 'md', from }: Props) {
  const onSale = compareAtPrice !== undefined && compareAtPrice > price;
  return (
    <Wrapper>
      <Current $size={size}>{from && <From>from </From>}{formatPrice(price)}</Current>
      {onSale && (
        <>
          <Original>{formatPrice(compareAtPrice)}</Original>
          <Discount>{Math.floor(((compareAtPrice - price) * 100) / compareAtPrice)}% off</Discount>
        </>
      )}
    </Wrapper>
  );
}
