import type { HomeSection, HomeSectionKind, HomeSectionPage } from '@ecotrivia/shared-utility';
import { ComponentType, useEffect } from 'react';
import { useQuery } from '@/hooks/useQuery';
import { Container } from '../container';
import { LoadError } from '../status-message';
import { homeSectionsApi } from '@/services';
import { ArticleRail } from './ArticleRail';
import { BannerRow } from './BannerRow';
import { CallbackForm } from './CallbackForm';
import { CardRail } from './CardRail';
import { ComparisonTable } from './ComparisonTable';
import { FaqBlock } from './FaqBlock';
import { HelpBlock } from './HelpBlock';
import { LogoStrip } from './LogoStrip';
import { ProductRow } from './ProductRow';
import { ReviewRail } from './ReviewRail';
import { SectionSkeleton } from './SectionSkeleton';
import { SplitBlock } from './SplitBlock';
import { StepsBlock } from './StepsBlock';
import { StoreFinder } from './StoreFinder';

const BY_KIND: Record<HomeSectionKind, ComponentType<{ section: HomeSection }>> = {
  PRODUCTS: ProductRow,
  BANNERS: BannerRow,
  CARDS: CardRail,
  SPLIT: SplitBlock,
  COMPARISON: ComparisonTable,
  STORES: StoreFinder,
  LOGOS: LogoStrip,
  REVIEWS: ReviewRail,
  ARTICLES: ArticleRail,
  HELP: HelpBlock,
  FAQ: FaqBlock,
  STEPS: StepsBlock,
  CALLBACK: CallbackForm,
};

/**
 * The sections built in /admin/home-sections for one page, in their order: the home page, or a
 * product type's pages. Nothing shows until the admin adds some.
 */
interface Props {
  page?: HomeSectionPage;
  onLoaded?: (count: number) => void;
  /** Show a skeleton section while the list loads: for pages that almost always have sections (home). */
  placeholder?: boolean;
}

export function HomeSections({ page = 'HOME', onLoaded, placeholder }: Props) {
  const { data: sections, loading, error, retry } = useQuery(`home-sections:${page}`, () => homeSectionsApi.list(page));
  const count = sections?.length;
  useEffect(() => {
    if (count !== undefined) onLoaded?.(count);
  }, [count]); // eslint-disable-line react-hooks/exhaustive-deps
  if (loading && placeholder) return <SectionSkeleton />;
  // Home only: the page would otherwise end at the banner. Elsewhere the sections are extras.
  if (error && placeholder) {
    return <Container><LoadError title="We couldn't load the rest of this page" error={error} onRetry={retry} /></Container>;
  }
  return (
    <>
      {sections?.map((s) => {
        const Section = BY_KIND[s.kind];
        return Section ? <Section key={s.id} section={s} /> : null;
      })}
    </>
  );
}
