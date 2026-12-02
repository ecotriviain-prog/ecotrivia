import { useNavigate } from 'react-router-dom';
import { Button, Container, Loader, ProductCard, ProductGrid, SectionHeading, StatusMessage } from '@/components';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import { Section } from './FeaturedProducts.style';

export function FeaturedProducts() {
  const navigate = useNavigate();
  const { data: products, loading, error } = useAsync(productsApi.featured, []);

  return (
    <Section>
      <Container>
        <SectionHeading
          eyebrow="Bestsellers"
          title="Loved by gardeners"
          subtitle="The gear our customers keep coming back for."
          action={<Button variant="outlined" endIcon="arrowRight" onClick={() => navigate(PATHS.shop)}>View all</Button>}
        />
        {loading && <Loader />}
        {error && <StatusMessage tone="error" title="Couldn't load products">Is the backend running on port 8080?</StatusMessage>}
        <ProductGrid>
          {products?.map((p) => <ProductCard key={p.id} product={p} />)}
        </ProductGrid>
      </Container>
    </Section>
  );
}
