import { HeroCarousel, HeroCarouselPlaceholder } from '@/components';
import { useAsync } from '@/hooks/useAsync';
import { heroSlidesApi } from '@/services';
import { FeaturedProducts } from './components/featured-products';
import { Hero } from './components/hero';
import { Newsletter } from './components/newsletter';
import { ShopByCategory } from './components/shop-by-category';
import { WhyUs } from './components/why-us';
import { Page } from './HomePage.style';

export function HomePage() {
  // Banners from /admin/hero-slides; the built-in hero shows when none are live (or the call fails).
  const { data: slides, loading } = useAsync(heroSlidesApi.list, []);

  return (
    <Page>
      {loading ? (
        <HeroCarouselPlaceholder aria-hidden />
      ) : slides?.length ? (
        <HeroCarousel slides={slides} />
      ) : (
        <Hero />
      )}
      <ShopByCategory />
      <FeaturedProducts />
      <WhyUs />
      <Newsletter />
    </Page>
  );
}
