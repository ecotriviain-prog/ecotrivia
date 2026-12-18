import { HeroCarousel, HeroCarouselPlaceholder } from '@/components';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useQuery } from '@/hooks/useQuery';
import { heroSlidesApi } from '@/services';
import { breakpoints } from '@/theme';
import { CategoryBand } from '@/components';
import { Hero } from './components/hero';
import { HomeSections } from '@/components/page-sections';
import { Newsletter } from './components/newsletter';
import { TrustStrip } from './components/trust-strip';
import { HiddenHeading, Page } from './HomePage.style';
import { HOME_HEADING, HOME_META } from '@ecotrivia/shared-utility';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * Hero → promise strip → category band → the sections built in /admin/home-sections → newsletter.
 * Phones put the category circles first, above the hero, as a light row (one tap to any category).
 */
export function HomePage() {
  usePageMeta(HOME_META);
  // Banners from /admin/hero-slides; the built-in hero shows when none are live (or the call fails).
  const { data: slides, loading } = useQuery('hero-slides', heroSlidesApi.list);
  const phone = useMediaQuery(`(max-width: ${breakpoints.sm}px)`);

  return (
    <Page>
      {phone && <CategoryBand tone="light" />}
      {loading ? (
        <HeroCarouselPlaceholder aria-hidden />
      ) : slides?.length ? (
        <>
          <HiddenHeading>{HOME_HEADING}</HiddenHeading>
          <HeroCarousel slides={slides} />
        </>
      ) : (
        <Hero />
      )}
      <TrustStrip />
      {!phone && <CategoryBand />}
      <HomeSections placeholder />
      <Newsletter />
    </Page>
  );
}
