import { guidesMeta } from '@ecotrivia/shared-utility';
import { Container, Heading, Loader, LoadError, StatusMessage } from '@/components';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useQuery } from '@/hooks/useQuery';
import { guidesApi } from '@/services';
import { GuideCard } from './components/guide-card';
import { Grid, Intro, Page } from './GuidesPage.style';

/** Every published plant care guide, newest first. */
export function GuidesPage() {
  const { data, loading, error, retry } = useQuery('guides', guidesApi.list);
  usePageMeta(data ? guidesMeta(data.length) : undefined);

  return (
    <Container>
      <Page>
        <Intro>
          <Heading level={1} variant="displaySm">Plant care guides</Heading>
          <p>
            Practical advice for growing plants in Indian homes, balconies and gardens: watering, light, repotting,
            pests and growing from seed.
          </p>
        </Intro>
        {loading && <Loader />}
        {error && <LoadError title="We couldn't load the guides" error={error} onRetry={retry} />}
        {data?.length === 0 && (
          <StatusMessage icon="sprout" title="Guides are on their way">
            We're writing our first plant care guides. Check back soon.
          </StatusMessage>
        )}
        {!!data?.length && (
          <Grid>
            {data.map((g, i) => <li key={g.slug}><GuideCard guide={g} eager={i < 2} /></li>)}
          </Grid>
        )}
      </Page>
    </Container>
  );
}
