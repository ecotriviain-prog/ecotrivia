import { Skeleton } from '@/components/skeleton';
import { Head, Lines, Product, Row, Summary } from './CartSkeleton.style';

/** The cart table's shape (heading, a few lines, subtotal and button) while the cart loads. */
export function CartSkeleton({ lines = 2 }: { lines?: number }) {
  return (
    <div role="status" aria-label="Loading your cart">
      <div aria-hidden>
        <Head><Skeleton $width="140px" $height="44px" /><Skeleton $width="120px" $height="18px" /></Head>
        {Array.from({ length: lines }, (_, i) => (
          <Row key={i}>
            <Product>
              <Skeleton />
              <Lines><Skeleton $width="80%" $height="18px" /><Skeleton $width="40%" /><Skeleton $width="110px" $height="36px" /></Lines>
            </Product>
            <Skeleton $width="70px" $height="18px" />
            <Skeleton $width="120px" $height="40px" />
            <Skeleton $width="70px" $height="18px" />
          </Row>
        ))}
        <Summary>
          <Skeleton $width="200px" $height="24px" />
          <Skeleton $width="min(100%, 360px)" />
          <Skeleton $height="52px" />
        </Summary>
      </div>
    </div>
  );
}
