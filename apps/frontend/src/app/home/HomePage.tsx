import { HeroCarousel, HeroCarouselPlaceholder } from '@/components';
import { useQuery } from '@/hooks/useQuery';
import { heroSlidesApi } from '@/services';
import { CategoryBand } from './components/category-band';
import { Hero } from './components/hero';
import { HomeSections } from '@/components/page-sections';
import { Newsletter } from './components/newsletter';
import { TrustStrip } from './components/trust-strip';
import { Page } from './HomePage.style';

/**
 * Hero → promise strip → category band → the sections built in /admin/home-sections → newsletter.
 */
export function HomePage() {
  // Banners from /admin/hero-slides; the built-in hero shows when none are live (or the call fails).
  const { data: slides, loading } = useQuery('hero-slides', heroSlidesApi.list);

  return (
    <Page>
      {loading ? (
        <HeroCarouselPlaceholder aria-hidden />
      ) : slides?.length ? (
        <HeroCarousel slides={slides} />
      ) : (
        <Hero />
      )}
      <TrustStrip />
      <CategoryBand />
      <HomeSections placeholder />
      <Newsletter />
    </Page>
  );
}
