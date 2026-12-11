import { useDeferredValue, useMemo, useState } from 'react';
import { Container, Heading, Loader, LoadError, LoadMore, SearchInput } from '@/components';
import { useQuery } from '@/hooks/useQuery';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import { Count, List, Name, Page, Row } from './PhotoCreditsPage.style';

/** Credits shown at a time; "Load more" adds the next lot. */
const PAGE = 48;

/**
 * Who took each freely licensed product photo, under which licence, and where it came from.
 * Hundreds of entries: a search box (product, photographer or licence) and 48 at a time keep it short on phones.
 */
export function PhotoCreditsPage() {
  const { data, loading, error, retry } = useQuery('photo-credits', productsApi.photoCredits);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const q = useDeferredValue(query.trim().toLowerCase());
  const matches = useMemo(
    () => (q && data
      ? data.filter((e) => `${e.product.name} ${e.credit.author} ${e.credit.license}`.toLowerCase().includes(q))
      : data ?? []),
    [data, q],
  );
  const shown = matches.slice(0, limit);
  return (
    <Container>
      <Page>
        <Heading level={1} variant="displaySm">Photo credits</Heading>
        <p>
          Some product photos are by other photographers, shared under free licences such as Creative Commons.
          They show the kind of plant you'll receive; the plant itself will differ a little.
        </p>
        {loading && <Loader />}
        {error && <LoadError title="We couldn't load the credits" error={error} onRetry={retry} />}
        {data && data.length === 0 && <p>All photos on the store are our own.</p>}
        {data && data.length > 0 && (
          <SearchInput
            value={query}
            onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }}
            placeholder="Search by product or photographer"
            aria-label="Search photo credits"
          />
        )}
        {data && data.length > 0 && q && (
          <Count role="status">{matches.length ? `${matches.length} ${matches.length === 1 ? 'photo matches' : 'photos match'}` : 'No photos match'} “{query.trim()}”</Count>
        )}
        {shown.length > 0 && (
          <List>
            {shown.map((e, i) => (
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
        {matches.length > PAGE && (
          <LoadMore shown={shown.length} total={matches.length} noun="photo" hasMore={shown.length < matches.length}
            loading={false} onLoadMore={() => setLimit((n) => n + PAGE)} auto={false} />
        )}
      </Page>
    </Container>
  );
}
