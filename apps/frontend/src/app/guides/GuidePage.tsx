import type { Guide } from '@ecotrivia/shared-utility';
import { guideMeta, NOT_FOUND_META } from '@ecotrivia/shared-utility';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Container, Loader, LoadError, ProductShelf, srcSetOf, StatusMessage } from '@/components';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useQuery } from '@/hooks/useQuery';
import { PATHS } from '@/router/paths';
import { guidesApi, HttpError } from '@/services';
import { GuideBody } from './components/guide-body';
import { GuideCard } from './components/guide-card';
import { Article, Cover, Crumbs, Header, Meta, More, MoreGrid, ShopLink } from './GuidePage.style';

/** Cover width in the article column. */
const COVER_SIZES = '(max-width: 800px) 100vw, 760px';

const dateText = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function GuidePage() {
  const { slug = '' } = useParams();
  const { data: guide, loading, error, retry } = useQuery(`guide:${slug}`, () => guidesApi.bySlug(slug));

  if (loading) return <Container><Loader /></Container>;
  if (error && !(error instanceof HttpError && error.status === 404)) {
    return <Container><LoadError title="We couldn't load this guide" error={error} onRetry={retry} /></Container>;
  }
  if (error || !guide) return <NotFound />;
  return <GuideView key={guide.slug} guide={guide} />;
}

function NotFound() {
  usePageMeta(NOT_FOUND_META);
  const navigate = useNavigate();
  return (
    <StatusMessage
      tone="error"
      title="Guide not found"
      action={<Button variant="outlined" onClick={() => navigate(PATHS.guides)}>All guides</Button>}
    >
      We couldn't find that guide. It may have been moved or taken down.
    </StatusMessage>
  );
}

function GuideView({ guide }: { guide: Guide }) {
  usePageMeta(guideMeta(guide));
  const cover = guide.cover;
  const updated = guide.updatedAt.slice(0, 10) !== guide.publishedAt.slice(0, 10);

  return (
    <>
      <Container>
        <Article>
          <Crumbs aria-label="Breadcrumb">
            <ol>
              <li><Link to={PATHS.home}>Home</Link></li>
              <li><Link to={PATHS.guides}>Plant care guides</Link></li>
              <li aria-current="page">{guide.title}</li>
            </ol>
          </Crumbs>

          <Header>
            {guide.category && <Link to={PATHS.category(guide.category.slug)}>{guide.category.name}</Link>}
            <h1>{guide.title}</h1>
            <p>{guide.summary}</p>
            <Meta>
              {guide.readMinutes} min read · {updated ? 'Updated ' : ''}
              <time dateTime={updated ? guide.updatedAt : guide.publishedAt}>{dateText(updated ? guide.updatedAt : guide.publishedAt)}</time>
            </Meta>
          </Header>

          {!!cover?.length && (
            <Cover>
              <img
                src={cover[cover.length - 1].url}
                srcSet={srcSetOf(cover)}
                sizes={COVER_SIZES}
                alt=""
                width={4}
                height={3}
                fetchPriority="high"
                decoding="async"
              />
            </Cover>
          )}

          <GuideBody body={guide.body} />

          {guide.category && (
            <ShopLink to={PATHS.category(guide.category.slug)}>Shop {guide.category.name} ›</ShopLink>
          )}
        </Article>
      </Container>

      <Container>
        <ProductShelf title="Products in this guide" products={guide.products} />
        {guide.more.length > 0 && (
          <More aria-labelledby="more-guides">
            <h2 id="more-guides">More plant care guides</h2>
            <MoreGrid>
              {guide.more.map((g) => <li key={g.slug}><GuideCard guide={g} /></li>)}
            </MoreGrid>
          </More>
        )}
      </Container>
    </>
  );
}
