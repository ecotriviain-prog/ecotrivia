import { FeaturedProducts } from './components/featured-products';
import { Hero } from './components/hero';
import { Newsletter } from './components/newsletter';
import { ShopByCategory } from './components/shop-by-category';
import { WhyUs } from './components/why-us';
import { Page } from './HomePage.style';

export function HomePage() {
  return (
    <Page>
      <Hero />
      <ShopByCategory />
      <FeaturedProducts />
      <WhyUs />
      <Newsletter />
    </Page>
  );
}
