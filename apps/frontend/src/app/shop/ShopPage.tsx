import type { ProductSort } from '@ecotrivia/shared-utility';
import { useSearchParams } from 'react-router-dom';
import {
  Container, Heading, IconButton, Loader, ProductCard, ProductGrid, SearchInput, Select, StatusMessage, Text,
} from '@/components';
import { useAsync } from '@/hooks/useAsync';
import { categoriesApi, productsApi } from '@/services';
import { FiltersSidebar } from './components/filters-sidebar';
import { Controls, Layout, Pagination, TitleBlock, Toolbar } from './ShopPage.style';

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

export function ShopPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? undefined;
  const search = params.get('search') ?? undefined;
  const sale = params.get('sale') === '1';
  const sort = (params.get('sort') as ProductSort | null) ?? 'newest';
  const page = Number(params.get('page') ?? 1);

  const { data: categories } = useAsync(categoriesApi.list, []);
  const { data, loading, error } = useAsync(
    () => productsApi.list({ category, search, sale: sale || undefined, sort, page }),
    [category, search, sale, sort, page],
  );

  const update = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in patch)) next.delete('page');
    setParams(next);
  };

  const activeCategory = categories?.find((c) => c.slug === category);
  // Parents of a nested category, top first: Plant Care › Garden Decor & Accessories.
  const trail: string[] = [];
  for (let c = activeCategory; c?.parentId; ) {
    c = categories?.find((x) => x.id === c!.parentId);
    if (c) trail.unshift(c.name);
  }
  const title = activeCategory?.name ?? (sale ? 'Clearance Sale' : 'All products');
  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 1;

  return (
    <Container>
      <Layout>
        <FiltersSidebar categories={categories ?? []} active={category} onSelect={(slug) => update({ category: slug })} />
        <div>
          <Toolbar>
            <TitleBlock>
              {trail.length > 0 && <Text tone="muted" variant="labelMd">{trail.join(' › ')}</Text>}
              <Heading level={1} variant="headlineLg">{title}</Heading>
              {data && (
                <Text tone="muted" variant="bodySm">
                  {data.total} {data.total === 1 ? 'product' : 'products'}
                  {sale && activeCategory && ' on sale'}
                  {search && ` matching “${search}”`}
                </Text>
              )}
            </TitleBlock>
            <Controls>
              <SearchInput
                key={search}
                placeholder="Search products…"
                defaultValue={search}
                aria-label="Search products"
                onKeyDown={(e) => e.key === 'Enter' && update({ search: e.currentTarget.value.trim() || undefined })}
              />
              <Select value={sort} aria-label="Sort by" onChange={(e) => update({ sort: e.target.value })}>
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Controls>
          </Toolbar>

          {loading && <Loader />}
          {error && <StatusMessage tone="error" title="Something went wrong">{error.message}</StatusMessage>}
          {data && !loading && data.items.length === 0 && (
            <StatusMessage icon="search" title={activeCategory && !search ? 'Coming soon' : 'No products found'}>
              {activeCategory && !search
                ? `We're stocking up ${activeCategory.name.toLowerCase()} — check back soon, or browse everything else.`
                : 'Try a different search or category.'}
            </StatusMessage>
          )}
          {data && !loading && (
            <ProductGrid>{data.items.map((p) => <ProductCard key={p.id} product={p} />)}</ProductGrid>
          )}

          {totalPages > 1 && (
            <Pagination aria-label="Pagination">
              <IconButton icon="chevronLeft" variant="inverted" aria-label="Previous page" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} />
              <Text variant="labelLg">Page {page} of {totalPages}</Text>
              <IconButton icon="chevronRight" variant="inverted" aria-label="Next page" disabled={page >= totalPages} onClick={() => update({ page: String(page + 1) })} />
            </Pagination>
          )}
        </div>
      </Layout>
    </Container>
  );
}
