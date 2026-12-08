import { Body, Footer, Line, Photo, Pill, Shell } from './ProductCardSkeleton.style';

/** Grey stand-in for a ProductCard while products load. Hidden from screen readers. */
export function ProductCardSkeleton() {
  return (
    <Shell aria-hidden>
      <Photo />
      <Body>
        <Line $width="80%" $height="20px" />
        <Line $width="55%" />
        <Footer>
          <Line $width="30%" $height="20px" />
          <Pill />
        </Footer>
      </Body>
    </Shell>
  );
}
