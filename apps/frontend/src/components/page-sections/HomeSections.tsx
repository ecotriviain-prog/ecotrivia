import type { HomeSection, HomeSectionKind, HomeSectionPage } from '@ecotrivia/shared-utility';
import { ComponentType } from 'react';
import { useAsync } from '@/hooks/useAsync';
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
export function HomeSections({ page = 'HOME', onLoaded }: { page?: HomeSectionPage; onLoaded?: (count: number) => void }) {
  const { data: sections } = useAsync(async () => {
    const list = await homeSectionsApi.list(page);
    onLoaded?.(list.length);
    return list;
  }, [page]);
  return (
    <>
      {sections?.map((s) => {
        const Section = BY_KIND[s.kind];
        return Section ? <Section key={s.id} section={s} /> : null;
      })}
    </>
  );
}
