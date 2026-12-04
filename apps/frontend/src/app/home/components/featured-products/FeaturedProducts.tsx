import { useNavigate } from 'react-router-dom';
import { Button, Container, Loader, ProductCard, ProductGrid, SectionHeading } from '@/components';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import { Section } from './FeaturedProducts.style';

export function FeaturedProducts() {
  const navigate = useNavigate();
  const { data: products, loading, error } = useAsync(productsApi.featured, []);

  // Nothing featured yet (or the API is down): leave the section out rather than show an empty shelf.
  if (!loading && (error || !products?.length)) return null;

  return (
    <Section>
      <Container>
        <SectionHeading
          eyebrow="Featured"
          title="Our picks"
          subtitle="Hand-picked favourites from the shop."
          action={<Button variant="outlined" endIcon="arrowRight" onClick={() => navigate(PATHS.shop)}>View all</Button>}
        />
        {loading && <Loader />}
        <ProductGrid>
          {products?.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
        </ProductGrid>
      </Container>
    </Section>
  );
}
