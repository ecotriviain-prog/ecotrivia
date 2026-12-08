import { Container } from '@/components';
import { Skeleton } from '@/components/skeleton';
import { Crumbs, Grid, Info } from '../../ProductDetailsPage.style';
import { Buttons, Chips, Lines, Photo, Photos, Thumbs } from './ProductSkeleton.style';

/** The product page's shape (photos left, name / price / choices / buttons right) while it loads. */
export function ProductSkeleton() {
  return (
    <Container role="status" aria-label="Loading product">
      <Crumbs as="div" aria-hidden><Skeleton $width="220px" $height="14px" /></Crumbs>
      <Grid aria-hidden>
        <Photos>
          <Photo />
          <Thumbs>{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} />)}</Thumbs>
        </Photos>
        <Info>
          <Lines>
            <Skeleton $width="90px" $height="22px" />
            <Skeleton $width="85%" $height="36px" />
            <Skeleton $width="55%" $height="36px" />
            <Skeleton $width="140px" $height="16px" />
          </Lines>
          <Skeleton $width="160px" $height="32px" />
          <Lines>
            <Skeleton $width="60px" />
            <Chips>{[72, 96, 84].map((px) => <Skeleton key={px} $width={`${px}px`} $height="40px" />)}</Chips>
          </Lines>
          <Buttons><Skeleton $height="52px" /><Skeleton $height="52px" /></Buttons>
          <Lines>
            <Skeleton />
            <Skeleton $width="92%" />
            <Skeleton $width="70%" />
          </Lines>
        </Info>
      </Grid>
    </Container>
  );
}
