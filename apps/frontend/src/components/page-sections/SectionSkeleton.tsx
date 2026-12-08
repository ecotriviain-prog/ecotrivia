import { ProductCardSkeleton, Rail, Skeleton } from '@/components';
import { SectionShell } from './shared/SectionShell';
import { TitleBar } from './SectionSkeleton.style';

/** Holds a section's place (heading and a row of cards) while the page's sections are fetched. */
export function SectionSkeleton() {
  return (
    <SectionShell tone="PLAIN">
      <div aria-hidden>
        <TitleBar>
          <Skeleton $width="min(320px, 70%)" $height="36px" />
          <Skeleton $width="min(220px, 50%)" />
        </TitleBar>
        <Rail label="Loading">
          {Array.from({ length: 5 }, (_, i) => <ProductCardSkeleton key={i} />)}
        </Rail>
      </div>
    </SectionShell>
  );
}
