import { useId } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@/hooks/useQuery';
import { PATHS } from '@/router/paths';
import { guidesApi } from '@/services';
import { GuideCard } from '../guide-card';
import { Grid, Head, Section } from './RelatedGuides.style';

/**
 * "Plant care guides" for a product's page or a collection's: the guides that recommend it or are
 * about its category (up to three). Nothing shows when none match.
 */
export function RelatedGuides({ product, category }: { product?: string; category?: string }) {
  const id = useId();
  const key = product ? `related-guides:product:${product}` : category ? `related-guides:category:${category}` : null;
  const { data } = useQuery(key, () => guidesApi.related({ product, category }).catch(() => []));
  if (!data?.length) return null;
  return (
    <Section aria-labelledby={id}>
      <Head>
        <h2 id={id}>Plant care guides</h2>
        <Link to={PATHS.guides}>All guides ›</Link>
      </Head>
      <Grid>
        {data.map((g) => <li key={g.slug}><GuideCard guide={g} /></li>)}
      </Grid>
    </Section>
  );
}
