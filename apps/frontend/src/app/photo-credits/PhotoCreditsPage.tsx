import { Container, Heading, Loader, StatusMessage } from '@/components';
import { useQuery } from '@/hooks/useQuery';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import { List, Name, Page, Row } from './PhotoCreditsPage.style';

/** Who took each freely licensed product photo, under which licence, and where it came from. */
export function PhotoCreditsPage() {
  const { data, loading, error } = useQuery('photo-credits', productsApi.photoCredits);
  return (
    <Container>
      <Page>
        <Heading level={1} variant="displaySm">Photo credits</Heading>
        <p>
          Some product photos are by other photographers, shared under free licences such as Creative Commons.
          They show the kind of plant you'll receive; the plant itself will differ a little.
        </p>
        {loading && <Loader />}
        {error && <StatusMessage tone="error" title="Couldn't load the credits">{error.message}</StatusMessage>}
        {data && data.length === 0 && <p>All photos on the store are our own.</p>}
        {data && data.length > 0 && (
          <List>
            {data.map((e, i) => (
              <Row key={`${e.product.slug}-${i}`}>
                {e.thumbnail[0] ? <img src={e.thumbnail[0].url} alt="" width={56} height={56} loading="lazy" /> : <span />}
                <div>
                  <Name to={PATHS.product(e.product.slug)}>{e.product.name}</Name>
                  <p>
                    Photo by <a href={e.credit.sourceUrl} target="_blank" rel="noopener noreferrer">{e.credit.author}</a>,{' '}
                    {e.credit.licenseUrl
                      ? <a href={e.credit.licenseUrl} target="_blank" rel="noopener noreferrer license">{e.credit.license}</a>
                      : e.credit.license}
                  </p>
                </div>
              </Row>
            ))}
          </List>
        )}
      </Page>
    </Container>
  );
}
