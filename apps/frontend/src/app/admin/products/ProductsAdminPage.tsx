import {
  AdminCategory,
  AdminProductRow,
  formatPrice,
  Paginated,
  PRODUCT_BADGE_LABEL,
  ProductStatus,
} from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BadgeTone, Button, FormError, Heading, Icon, IconButton, Loader, SearchInput, Select, StatusMessage, Switch, Text } from '@/components';
import { PATHS } from '@/router/paths';
import { adminCategoriesApi, adminProductsApi } from '@/services';
import { Cell, EmptyRow, Muted, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { HeaderActions, PageHeader, SearchBox, SegmentButton, Segmented, Stat, Stats, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { Filters, Money, NoPhoto, Pager, ProductName, ProductTable, StatusCell, StockText, Thumb } from './ProductsAdminPage.style';

const PAGE_SIZE = 20;

const STATUS: Record<ProductStatus, { label: string; tone: BadgeTone }> = {
  ACTIVE: { label: 'On store', tone: 'primary' },
  DRAFT: { label: 'Draft', tone: 'secondary' },
  ARCHIVED: { label: 'Archived', tone: 'neutral' },
};

const STATUS_FILTERS: { value: ProductStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'ACTIVE', label: 'On store' },
  { value: 'DRAFT', label: 'Drafts' },
  { value: 'ARCHIVED', label: 'Archived' },
];

const priceText = (r: AdminProductRow) =>
  r.price === undefined ? '—' : r.maxPrice && r.maxPrice > r.price ? `${formatPrice(r.price)} – ${formatPrice(r.maxPrice)}` : formatPrice(r.price);

export function ProductsAdminPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const search = params.get('q') ?? '';
  const categoryId = params.get('category') ?? '';
  const status = (params.get('status') ?? '') as ProductStatus | '';
  const lowStock = params.get('low') === '1';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [data, setData] = useState<Paginated<AdminProductRow>>();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [busyId, setBusyId] = useState<string>();
  const [typed, setTyped] = useState(search);

  const update = useCallback(
    (patch: Record<string, string | undefined>) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
        if (!('page' in patch)) next.delete('page');
        return next;
      }, { replace: true });
    },
    [setParams],
  );

  // Search as you type, after a short pause.
  useEffect(() => {
    if (typed.trim() === search) return;
    const t = setTimeout(() => update({ q: typed.trim() || undefined }), 300);
    return () => clearTimeout(t);
  }, [typed, search, update]);

  const load = useCallback(async () => {
    try {
      setData(
        await adminProductsApi.list({
          search: search || undefined,
          categoryId: categoryId || undefined,
          status: status || undefined,
          lowStock: lowStock || undefined,
          page,
          pageSize: PAGE_SIZE,
        }),
      );
      setLoadError(undefined);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  }, [search, categoryId, status, lowStock, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    adminCategoriesApi.list().then(setCategories).catch(() => undefined);
  }, []);

  const categoryOptions = useMemo(() => {
    const out: { c: AdminCategory; depth: number }[] = [];
    const walk = (parentId: string | null, depth: number) =>
      categories
        .filter((c) => c.parentId === parentId)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .forEach((c) => {
          out.push({ c, depth });
          walk(c.id, depth + 1);
        });
    walk(null, 0);
    return out;
  }, [categories]);

  const remove = async (r: AdminProductRow) => {
    if (!window.confirm(`Delete “${r.name}”? Its photos are deleted too. This can't be undone.`)) return;
    setBusyId(r.id);
    setActionError(undefined);
    try {
      await adminProductsApi.remove(r.id);
      await load();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusyId(undefined);
    }
  };

  /**
   * The row's on/off switch: on puts the product on the store, off makes it a draft (hidden).
   * The row changes at once; if the server refuses (no photo or price yet), it switches back.
   */
  const toggleOnStore = async (r: AdminProductRow, on: boolean) => {
    const next: ProductStatus = on ? 'ACTIVE' : 'DRAFT';
    const setRow = (s: ProductStatus) =>
      setData((d) => d && { ...d, items: d.items.map((x) => (x.id === r.id ? { ...x, status: s } : x)) });
    setBusyId(r.id);
    setActionError(undefined);
    setRow(next);
    try {
      await adminProductsApi.setStatus(r.id, next);
    } catch (err) {
      setRow(r.status);
      setActionError(`“${r.name}”: ${(err as Error).message}`);
    } finally {
      setBusyId(undefined);
    }
  };

  const filtered = !!(search || categoryId || status || lowStock);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Products</Heading>
          <Text tone="secondary">
            Everything you sell. Shoppers only see products that are On store and have a photo and a price.
          </Text>
        </div>
        <HeaderActions>
          <Button variant="outlined" startIcon="external" onClick={() => window.open(PATHS.shop, '_blank')}>View store</Button>
          <Button startIcon="plus" onClick={() => navigate(PATHS.adminProductNew)}>New product</Button>
        </HeaderActions>
      </PageHeader>

      <Toolbar>
        <Filters>
          <Segmented role="group" aria-label="Status">
            {STATUS_FILTERS.map((f) => (
              <SegmentButton key={f.label} type="button" aria-pressed={status === f.value} onClick={() => update({ status: f.value || undefined })}>
                {f.label}
              </SegmentButton>
            ))}
          </Segmented>
          <Select value={categoryId} onChange={(e) => update({ category: e.target.value || undefined })} aria-label="Category">
            <option value="">All categories</option>
            {categoryOptions.map(({ c, depth }) => (
              <option key={c.id} value={c.id}>
                {depth ? `${'   '.repeat(depth)}↳ ` : `${c.icon} `}
                {c.name}
              </option>
            ))}
          </Select>
          <Switch checked={lowStock} onChange={(on) => update({ low: on ? '1' : undefined })} label="Low or out of stock" />
        </Filters>
        <SearchBox>
          <SearchInput value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search name, slug or SKU" aria-label="Search products" />
        </SearchBox>
      </Toolbar>

      {data && (
        <Stats>
          <Stat><strong>{data.total}</strong> {filtered ? 'matching' : data.total === 1 ? 'product' : 'products'}</Stat>
        </Stats>
      )}

      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load products">{loadError}</StatusMessage>}
      {!data && !loadError && <Loader />}
      {data?.total === 0 && !filtered && (
        <StatusMessage icon="box" title="No products yet">
          Add your first product with its photos, price and stock. Save it as a draft until it is ready.
        </StatusMessage>
      )}

      {data && (data.total > 0 || filtered) && (
        <TableWrap>
          <ProductTable>
            <thead>
              <tr>
                <Th $width="80px">Photo</Th>
                <Th>Product</Th>
                <Th $width="130px">Category</Th>
                <Th $width="96px" $align="right">Price</Th>
                <Th $width="124px">Stock</Th>
                <Th $width="150px">On store</Th>
                <Th $width="160px" $align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 && (
                <tr><EmptyRow colSpan={7}>No products match these filters.</EmptyRow></tr>
              )}
              {data.items.map((r) => {
                const tone = r.stock === 0 ? 'out' : r.lowStockCount > 0 ? 'low' : 'ok';
                return (
                  <Tr key={r.id} $dimmed={r.status !== 'ACTIVE'} aria-busy={busyId === r.id}>
                    <Td>
                      {r.thumbnail ? (
                        <Thumb><img src={r.thumbnail[0]?.url} alt="" loading="lazy" /></Thumb>
                      ) : (
                        <NoPhoto title="No photo yet"><Icon name="image" size={22} /></NoPhoto>
                      )}
                    </Td>
                    <Td data-keep>
                      <ProductName>
                        <Link to={PATHS.adminProduct(r.id)}>{r.name}</Link>
                        <small>
                          {r.variantCount > 1 ? `${r.variantCount} options` : r.variantCount === 0 ? 'No price yet' : '1 option'}
                          {' · '}{r.imageCount} {r.imageCount === 1 ? 'photo' : 'photos'}
                          {r.isFeatured && ' · ★ Featured'}
                          {r.badge && ` · ${PRODUCT_BADGE_LABEL[r.badge]}`}
                        </small>
                      </ProductName>
                    </Td>
                    <Td><Muted>{r.categoryName}</Muted></Td>
                    <Td $align="right"><Money>{priceText(r)}</Money></Td>
                    <Td>
                      <StockText $tone={tone}>
                        {tone !== 'ok' && <Icon name="alert" size={15} />}
                        {r.stock === 0 ? 'Out of stock' : `${r.stock} in stock`}
                      </StockText>
                      {tone === 'low' && <Muted><br />{r.lowStockCount} {r.lowStockCount === 1 ? 'option' : 'options'} running low</Muted>}
                    </Td>
                    <Td data-keep>
                      <StatusCell $tone={r.status === 'ACTIVE' ? 'on' : r.status === 'ARCHIVED' ? 'archived' : 'off'}>
                        <Switch
                          checked={r.status === 'ACTIVE'}
                          onChange={(on) => toggleOnStore(r, on)}
                          disabled={busyId === r.id}
                          aria-label={r.status === 'ACTIVE' ? `Hide ${r.name} from the store` : `Show ${r.name} on the store`}
                          title={r.status === 'ACTIVE' ? 'On the store: switch off to hide it' : 'Hidden: switch on to show it on the store'}
                        />
                        {STATUS[r.status].label}
                      </StatusCell>
                    </Td>
                    <Td $align="right" data-keep>
                      <Cell $align="right" $nowrap>
                        {r.status === 'ACTIVE' && (
                          <IconButton icon="external" aria-label={`View ${r.name} on the store`} onClick={() => window.open(PATHS.product(r.slug), '_blank')} />
                        )}
                        <IconButton icon="edit" aria-label={`Edit ${r.name}`} onClick={() => navigate(PATHS.adminProduct(r.id))} />
                        <IconButton icon="trash" aria-label={`Delete ${r.name}`} onClick={() => remove(r)} disabled={!!busyId} />
                      </Cell>
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </ProductTable>
        </TableWrap>
      )}

      {data && totalPages > 1 && (
        <Pager aria-label="Pages">
          <IconButton icon="chevronLeft" aria-label="Previous page" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} />
          <span>Page {page} of {totalPages}</span>
          <IconButton icon="chevronRight" aria-label="Next page" disabled={page >= totalPages} onClick={() => update({ page: String(page + 1) })} />
        </Pager>
      )}
    </Wrapper>
  );
}
