import { Container, PageSection, SectionHeading, StatusMessage } from '@/components';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { categoriesApi } from '@/services';
import { Emblem, Grid, Name, Tile } from './ShopByCategory.style';

export function ShopByCategory() {
  const { data: categories, error } = useAsync(categoriesApi.list, []);

  return (
    <PageSection>
      <Container>
        <SectionHeading eyebrow="Browse" title="Shop by category" subtitle="Find exactly what your garden is missing." />
        {error && <StatusMessage tone="error" title="Couldn't load categories" />}
        <Grid>
          {categories?.filter((c) => !c.parentId).map((c) => (
            <Tile key={c.id} to={PATHS.category(c.slug)}>
              <Emblem aria-hidden>{c.icon}</Emblem>
              <Name>{c.name}</Name>
            </Tile>
          ))}
        </Grid>
      </Container>
    </PageSection>
  );
}
