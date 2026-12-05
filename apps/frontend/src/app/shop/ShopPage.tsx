import { COLLECTION_SECTION_PAGES, PRODUCT_SORT_LABEL, PRODUCT_SORTS } from '@ecotrivia/shared-utility';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  Button, Container, Heading, Icon, IconButton, Loader, ProductCard, ProductGrid, Select, StatusMessage, Text,
} from '@/components';
import { HomeSections } from '@/components/page-sections';
import { useAsync } from '@/hooks/useAsync';
import { categoriesApi, productsApi } from '@/services';
import { choiceCount, Choices, readChoices, readSort, writeChoices } from './choices';
import { ActiveFilters } from './components/active-filters';
import { FilterDrawer } from './components/filter-drawer';
import { Bar, Dot, FilterButton, Page, Pagination, SortLabel, TitleBlock } from './ShopPage.style';

/**
 * A collection (all products, a category, a search or the sale), laid out like Ugaoo's:
 * title, a FILTER | Sort by bar, chips for the filters in use, then the grid.
 * Filters live in the URL (?min=&max=&stock=1&filter=light:Low light) so a filtered page can be shared.
 */
export function ShopPage() {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const qs = params.toString();
  const choices = useMemo(() => readChoices(new URLSearchParams(qs)), [qs]);
  const sort = readSort(params);
  const search = params.get('search') ?? undefined;
  const sale = params.get('sale') === '1';
  const page = Math.max(1, Number(params.get('page')) || 1);

  // The collection the page was opened on: the drawer's "All" category returns here. Changes made
  // from this page (filters, sort, pages) carry state.inCollection; any other visit starts afresh.
  const location = useLocation();
  const [baseCategory, setBaseCategory] = useState(choices.category);
  useEffect(() => {
    if (!(location.state as { inCollection?: boolean } | null)?.inCollection) setBaseCategory(choices.category);
  }, [location.key]);
  const scope = useMemo(() => ({ category: baseCategory, search, sale: sale || undefined }), [baseCategory, search, sale]);

  const { data: categories } = useAsync(categoriesApi.list, []);
  const { data, loading, error } = useAsync(
    () => productsApi.list({
      category: choices.category, search, sale: sale || undefined, sort, page,
      minPrice: choices.min, maxPrice: choices.max, inStock: choices.inStock || undefined, filters: choices.filters,
    }),
    [qs],
  );

  const go = (next: URLSearchParams) => setParams(next, { state: { inCollection: true } });
  const apply = (c: Choices) => go(writeChoices(params, c));
  const set = (key: string, value?: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    go(next);
  };

  const activeCategory = categories?.find((c) => c.slug === choices.category);
  // Parents of a nested category, top first: Plant Care › Garden Decor & Accessories.
  const trail: string[] = [];
  for (let c = activeCategory; c?.parentId; ) {
    c = categories?.find((x) => x.id === c!.parentId);
    if (c) trail.unshift(c.name);
  }
  const title = search ? `Search: “${search}”` : activeCategory?.name ?? (sale ? 'Clearance Sale' : 'All products');
  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 1;
  const filtered = choiceCount(choices) > 0 || choices.category !== baseCategory;

  const sectionPage = baseCategory ? COLLECTION_SECTION_PAGES[baseCategory] : undefined;
  return (
    <>
    <Container>
      <Page>
        <TitleBlock>
          {trail.length > 0 && <Text tone="muted" variant="labelMd">{trail.join(' › ')}</Text>}
          <Heading level={1} variant="headlineLg">{title}</Heading>
          {data && (
            <Text tone="muted" variant="bodySm">
              {data.total} {data.total === 1 ? 'product' : 'products'}{sale && activeCategory && ' on sale'}
            </Text>
          )}
        </TitleBlock>

        <Bar>
          <FilterButton type="button" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog"
            aria-label={filtered ? `Filter (${choiceCount(choices) || 1} in use)` : 'Filter'}>
            <Icon name="sliders" size={20} />
            {filtered && <Dot aria-hidden />}
            Filter
          </FilterButton>
          <SortLabel>
            <span>Sort by</span>
            <Select value={sort} onChange={(e) => set('sort', e.target.value === 'featured' ? undefined : e.target.value)}>
              {PRODUCT_SORTS.map((s) => <option key={s} value={s}>{PRODUCT_SORT_LABEL[s]}</option>)}
            </Select>
          </SortLabel>
        </Bar>

        <ActiveFilters choices={choices} onChange={apply} />

        {loading && <Loader />}
        {error && <StatusMessage tone="error" title="Something went wrong">{error.message}</StatusMessage>}
        {data && !loading && data.items.length === 0 && (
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
        {data && !loading && (
          <ProductGrid>{data.items.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 4} />)}</ProductGrid>
        )}

        {totalPages > 1 && (
          <Pagination aria-label="Pagination">
            <IconButton icon="chevronLeft" variant="inverted" aria-label="Previous page" disabled={page <= 1} onClick={() => set('page', String(page - 1))} />
            <Text variant="labelLg">Page {page} of {totalPages}</Text>
            <IconButton icon="chevronRight" variant="inverted" aria-label="Next page" disabled={page >= totalPages} onClick={() => set('page', String(page + 1))} />
          </Pagination>
        )}
      </Page>

      <FilterDrawer open={filtersOpen} onClose={() => setFiltersOpen(false)} scope={scope} applied={choices} onApply={apply} />
    </Container>
    {/* Collections with a page of their own (Gifting) show its admin-built sections under the products. */}
    {sectionPage && <HomeSections page={sectionPage} />}
    </>
  );
}
