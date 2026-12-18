import { collectionHeading, collectionMeta, COLLECTION_SECTION_PAGES, NOT_FOUND_META, PRODUCT_SORT_LABEL, PRODUCT_SORTS } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Button, CategoryBand, Container, Heading, Icon, LoadMore, ProductCard, ProductCardSkeleton, ProductGrid, RelatedGuides, Select, StatusMessage, Text,
} from '@/components';
import { HomeSections } from '@/components/page-sections';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useQuery } from '@/hooks/useQuery';
import { categoriesApi, productsApi } from '@/services';
import { breakpoints } from '@/theme';
import { choiceCount, Choices, readChoices, readSort, shopLocation, writeChoices } from './choices';
import { ActiveFilters } from './components/active-filters';
import { CategoryAbout } from './components/category-about';
import { FilterDrawer } from './components/filter-drawer';
import { SortSheet } from './components/sort-sheet';
import { Bar, Circles, Dot, FilterButton, Page, Results, SortLabel, TitleBlock } from './ShopPage.style';
import { useProductFeed } from './useProductFeed';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Skeleton cards on a first load, and at the end of the grid while the next page loads. */
const FIRST_LOAD_SKELETONS = 8;
const MORE_SKELETONS = 4;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A collection (all products, a category, a search or the sale), laid out like Ugaoo's:
 * title, a FILTER | Sort by bar, chips for the filters in use, then the grid.
 * Filters live in the URL (?min=&max=&stock=1&filter=light:Low light) so a filtered page can be shared.
 * Products load a page at a time as the shopper scrolls; ?page=N records how far they got, so a
 * refresh or shared link shows the same list, and Back from a product returns to the same spot.
 */
export function ShopPage() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  // Old category links (/shop?category=x) still work: they move to the category's own page.
  if (!slug && params.get('category')) return <Navigate to={shopLocation(params)} replace />;
  return <Collection slug={slug} />;
}

/** The shop for /shop (everything, a search, the sale) or /collections/<slug> (one category). */
function Collection({ slug }: { slug?: string }) {
  const [urlParams, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const phone = useMediaQuery(`(max-width: ${breakpoints.sm}px)`);
  const navigate = useNavigate();
  // The category is in the path; the rest of the page reads it as one more choice, like ?category= was.
  const urlQs = urlParams.toString();
  const params = useMemo(() => {
    const p = new URLSearchParams(urlQs);
    if (slug) p.set('category', slug);
    return p;
  }, [urlQs, slug]);
  const qs = params.toString();
  const choices = useMemo(() => readChoices(new URLSearchParams(qs)), [qs]);
  const sort = readSort(params);
  const search = params.get('search') ?? undefined;
  const sale = params.get('sale') === '1';
  const page = Math.max(1, Number(params.get('page')) || 1);
  // Everything that picks the products except the page: a change starts the list again.
  const listKey = useMemo(() => {
    const p = new URLSearchParams(qs);
    p.delete('page');
    return p.toString();
  }, [qs]);

  // The collection the page was opened on: the drawer's "All" category returns here. Changes made
  // from this page (filters, sort, pages) carry state.inCollection; any other visit starts afresh.
  const location = useLocation();
  const state = location.state as { inCollection?: boolean; base?: string } | null;
  const inCollection = !!state?.inCollection;
  // Moving between /shop and a category's page starts a new page: the collection it began on comes along.
  const [baseCategory, setBaseCategory] = useState(inCollection && state && 'base' in state ? state.base : choices.category);
  useEffect(() => {
    if (!inCollection) setBaseCategory(choices.category);
  }, [location.key]);
  const scope = useMemo(() => ({ category: baseCategory, search, sale: sale || undefined }), [baseCategory, search, sale]);

  const { data: categories } = useQuery('categories', categoriesApi.list);
  const fetchPage = (p: number) => productsApi.list({
    category: choices.category, search, sale: sale || undefined, sort, page: p,
    minPrice: choices.min, maxPrice: choices.max, inStock: choices.inStock || undefined, filters: choices.filters,
  });
  // Keep ?page= in step with the list, without a new history entry or a jump.
  const onPage = useCallback((p: number) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    next.set('page', String(p));
    return next;
  }, { replace: true, preventScrollReset: true, state: { inCollection: true } }), [setParams]);
  const { feed, shown, refreshing, error, retry, hasMore, loadingMore, moreError, loadMore } = useProductFeed({
    key: listKey, fetchPage, startPage: page, keepPrevious: inCollection, onPage,
  });

  // After a filter or sort change, bring the top of the list back into view if it's above the screen.
  const barRef = useRef<HTMLDivElement>(null);
  const go = (next: URLSearchParams) => {
    navigate(shopLocation(next), { state: { inCollection: true, base: baseCategory }, preventScrollReset: true });
    const bar = barRef.current;
    if (bar && bar.getBoundingClientRect().top < 0) {
      bar.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  };
  const apply = (c: Choices) => go(writeChoices(params, c));
  const set = (key: string, value?: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    go(next);
  };

  const activeCategory = categories?.find((c) => c.slug === choices.category);
  // Parents of a nested category, top first: Plant Care › Garden Decor & Accessories.
  const trail: string[] = [];
  for (let c = activeCategory; c?.parentId; ) {
    c = categories?.find((x) => x.id === c!.parentId);
    if (c) trail.unshift(c.name);
  }
  // Circles above the bar: a category's subcategories; on a subcategory, it and its siblings (current one marked);
  // on All products, the top categories. None for searches, the sale, or a row of one.
  const circles = useMemo(() => {
    if (!categories || search || sale) return [];
    const withProducts = (list: typeof categories) => list.filter((c) => (c.productCount ?? 0) > 0);
    if (!activeCategory) return choices.category ? [] : withProducts(categories.filter((c) => !c.parentId));
    const kids = withProducts(categories.filter((c) => c.parentId === activeCategory.id));
    if (kids.length) return kids;
    return activeCategory.parentId ? withProducts(categories.filter((c) => c.parentId === activeCategory.parentId)) : [];
  }, [categories, activeCategory, choices.category, search, sale]);

  const title = collectionHeading({ category: activeCategory, search, sale });
  // Until the categories arrive, a category's name isn't known; an unknown one is a missing page (as on the server).
  // Its search phrase titles the page (as on the server); the about text below reads the same data.
  const contentSlug = activeCategory && !search ? activeCategory.slug : undefined;
  const { data: content } = useQuery(contentSlug ? `category-content:${contentSlug}` : null, () => categoriesApi.content(contentSlug!));
  usePageMeta(
    !choices.category || search ? collectionMeta({ search, sale, page })
      : activeCategory ? collectionMeta({ category: { ...activeCategory, searchPhrase: content?.searchPhrase }, search, sale, page })
      : categories ? NOT_FOUND_META : undefined,
  );
  const filtered = choiceCount(choices) > 0 || choices.category !== baseCategory;

  const sectionPage = baseCategory ? COLLECTION_SECTION_PAGES[baseCategory] : undefined;
  return (
    <>
    <Container>
      <Page>
        <TitleBlock>
          {trail.length > 0 && <Text tone="muted" variant="labelMd">{trail.join(' › ')}</Text>}
          <Heading level={1} variant="headlineLg">{title}</Heading>
          {feed && (
            <Text tone="muted" variant="bodySm">
              {feed.total} {feed.total === 1 ? 'product' : 'products'}{sale && activeCategory && ' on sale'}
            </Text>
          )}
        </TitleBlock>

        {circles.length > 1 && (
          <Circles>
            <CategoryBand tone="light" items={circles} activeSlug={activeCategory?.slug} />
          </Circles>
        )}

        <Bar ref={barRef}>
          <FilterButton type="button" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog"
            aria-label={filtered ? `Filter (${choiceCount(choices) || 1} in use)` : 'Filter'}>
            <Icon name="sliders" size={20} />
            {filtered && <Dot aria-hidden />}
            Filter
          </FilterButton>
          {phone ? (
            <SortSheet value={sort} onChange={(s) => set('sort', s === 'featured' ? undefined : s)} />
          ) : (
            <SortLabel>
              <span>Sort by</span>
              <Select value={sort} onChange={(e) => set('sort', e.target.value === 'featured' ? undefined : e.target.value)}>
                {PRODUCT_SORTS.map((s) => <option key={s} value={s}>{PRODUCT_SORT_LABEL[s]}</option>)}
              </Select>
            </SortLabel>
          )}
        </Bar>

        <ActiveFilters choices={choices} onChange={apply} />

        {error && !shown && (
          <StatusMessage tone="error" title="We couldn't load these products"
            action={<Button variant="secondary" onClick={retry}>Try again</Button>}>
            Check your connection and try again.
          </StatusMessage>
        )}
        {feed && feed.items.length === 0 && (
          filtered ? (
            <StatusMessage icon="sliders" title="No products match these filters"
              action={<Button variant="secondary" onClick={() => apply({ category: baseCategory, inStock: false, filters: [] })}>Clear filters</Button>}>
              Try removing a filter or widening the price range.
            </StatusMessage>
          ) : (
            <StatusMessage icon="search" title={activeCategory && !search ? 'Coming soon' : 'No products found'}>
              {activeCategory && !search
                ? `We're stocking up ${activeCategory.name.toLowerCase()} — check back soon, or browse everything else.`
                : 'Try a different search or category.'}
            </StatusMessage>
          )
        )}
        {!shown && !error && (
          <ProductGrid aria-busy="true" aria-label="Loading products">
            {Array.from({ length: FIRST_LOAD_SKELETONS }, (_, i) => <ProductCardSkeleton key={i} />)}
          </ProductGrid>
        )}
        {shown && shown.items.length > 0 && !(feed && !feed.items.length) && (
          // While a new filter loads, the old products stay in place, faded, so nothing jumps.
          <Results $stale={refreshing} aria-busy={refreshing || loadingMore}>
            <ProductGrid>
              {shown.items.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 4} />)}
              {loadingMore && Array.from({ length: MORE_SKELETONS }, (_, i) => <ProductCardSkeleton key={`more-${i}`} />)}
            </ProductGrid>
            {error && (
              <StatusMessage tone="error" title="We couldn't update the list"
                action={<Button variant="secondary" onClick={retry}>Try again</Button>}>
                The products shown may not match your filters.
              </StatusMessage>
            )}
          </Results>
        )}
        {/* Only for lists longer than one page: "Showing 4 of 4" says nothing new. */}
        {feed && feed.total > feed.pageSize && (
          <LoadMore shown={feed.items.length} total={feed.total} noun="product" hasMore={hasMore}
            loading={loadingMore} error={moreError} onLoadMore={loadMore} />
        )}
        {/* A collection's own page (not a search within it): its about text and questions. */}
        {slug && !search && <CategoryAbout slug={slug} />}
        {slug && !search && <RelatedGuides category={slug} />}
      </Page>

      <FilterDrawer open={filtersOpen} onClose={() => setFiltersOpen(false)} scope={scope} applied={choices} onApply={apply} />
    </Container>
    {/* Collections with a page of their own (Gifting) show its admin-built sections under the products. */}
    {sectionPage && <HomeSections page={sectionPage} />}
    </>
  );
}
