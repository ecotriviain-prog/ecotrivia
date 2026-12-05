import { formatPrice, ProductFacets } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Button, Icon, IconButton, Input, SideDrawer } from '@/components';
import { productsApi } from '@/services';
import { Choices, describeFilter, toggle } from '../../choices';
import { Actions, Empty, GroupRow, Options, PriceBox, SubHead } from './FilterDrawer.style';

interface Props {
  open: boolean;
  onClose: () => void;
  /** The collection: the page's own category, search and sale. */
  scope: { category?: string; search?: string; sale?: boolean };
  /** Choices in force now (the drawer starts from these). */
  applied: Choices;
  onApply: (c: Choices) => void;
}

type View = 'list' | 'category' | 'price' | 'stock' | string;

const query = (scope: Props['scope'], c: Choices, category = c.category) => ({
  ...scope,
  category,
  minPrice: c.min,
  maxPrice: c.max,
  inStock: c.inStock || undefined,
  filters: c.filters,
});

/**
 * Ugaoo-style filter drawer: a list of groups (category, price, availability, the products'
 * details); tap one to choose within it; APPLY puts the choices on the page. The header shows
 * how many products the current draft would show.
 */
export function FilterDrawer({ open, onClose, scope, applied, onApply }: Props) {
  const [draft, setDraft] = useState<Choices>(applied);
  const [view, setView] = useState<View>('list');
  const [facets, setFacets] = useState<ProductFacets>();
  const [price, setPrice] = useState({ min: '', max: '' });

  // Start from what's applied each time it opens.
  useEffect(() => {
    if (!open) return;
    setDraft(applied);
    setView('list');
    setPrice({ min: applied.min?.toString() ?? '', max: applied.max?.toString() ?? '' });
  }, [open, applied]);

  // The collection without the shopper's category pick: its subcategories, fetched once per opening.
  const [base, setBase] = useState<{ key: string; facets: ProductFacets }>();
  useEffect(() => {
    if (!open) return;
    let live = true;
    const q = query(scope, applied, scope.category);
    productsApi.facets(q).then((f) => { if (live) setBase({ key: JSON.stringify(q), facets: f }); }).catch(() => undefined);
    return () => { live = false; };
  }, [open, scope, applied]);

  // Live counts for the draft (debounced); reuses the base answer when the draft asks the same thing.
  useEffect(() => {
    if (!open) return;
    const q = query(scope, draft);
    if (base?.key === JSON.stringify(q)) { setFacets(base.facets); return; }
    let live = true;
    const t = setTimeout(() => {
      productsApi.facets(q).then((f) => { if (live) setFacets(f); }).catch(() => undefined);
    }, 250);
    return () => { live = false; clearTimeout(t); };
  }, [open, scope, draft, base]);

  const subcats = (draft.category === scope.category ? facets : base?.facets)?.categories ?? base?.facets.categories ?? [];
  const set = (patch: Partial<Choices>) => setDraft((d) => ({ ...d, ...patch }));
  /** The two price boxes as numbers (blank = no limit; swapped if the wrong way round). */
  const priceRange = (p = price) => {
    const n = (v: string) => (v.trim() === '' || !Number.isFinite(Number(v)) ? undefined : Math.max(0, Math.round(Number(v))));
    let min = n(p.min);
    let max = n(p.max);
    if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
    return { min, max };
  };
  const commitPrice = () => set(priceRange());

  const groupSummary = (key: string) =>
    draft.filters.filter((f) => f.startsWith(`${key}:`)).map((f) => describeFilter(f).value).join(', ');
  const categoryName = subcats.find((c) => c.slug === draft.category)?.name;
  const priceSummary = draft.min !== undefined || draft.max !== undefined
    ? `${formatPrice(draft.min ?? 0)} – ${draft.max !== undefined ? formatPrice(draft.max) : 'any'}` : '';

  const groups: { key: View; label: string; summary: string }[] = [
    ...(subcats.length > 0 ? [{ key: 'category', label: 'Category', summary: categoryName ?? '' }] : []),
    { key: 'price', label: 'Price', summary: priceSummary },
    { key: 'stock', label: 'Availability', summary: draft.inStock ? 'In stock' : '' },
    ...(facets?.groups ?? []).map((g) => ({ key: `attr:${g.key}`, label: g.label, summary: groupSummary(g.key) })),
  ];
  const openGroup = groups.find((g) => g.key === view);
  const attr = view.startsWith('attr:') ? facets?.groups.find((g) => `attr:${g.key}` === view) : undefined;

  const apply = () => {
    onApply({ ...draft, ...priceRange() });
    onClose();
  };
  const clear = () => {
    setDraft({ category: scope.category, inStock: false, filters: [] });
    setPrice({ min: '', max: '' });
  };

  const count = facets?.total;
  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      title="Filter"
      centered
      subtitle={count === undefined ? ' ' : `${count} ${count === 1 ? 'product' : 'products'}`}
      footer={
        <Actions>
          <Button size="lg" fullWidth onClick={apply}>{count === 0 ? 'Apply (no products)' : 'Apply'}</Button>
          <button type="button" onClick={clear}>Clear</button>
        </Actions>
      }
    >
      {view === 'list' || !openGroup ? (
        <nav aria-label="Filter groups">
          {groups.map((g) => (
            <GroupRow key={g.key} type="button" onClick={() => setView(g.key)}>
              <span>{g.label}</span>
              {g.summary && <small>{g.summary}</small>}
              <Icon name="arrowRight" size={20} />
            </GroupRow>
          ))}
          {facets && facets.groups.length === 0 && (
            <Empty>More filters (like light or care level) appear here once these products have those details.</Empty>
          )}
        </nav>
      ) : (
        <section aria-labelledby="filter-group-title">
          <SubHead>
            <IconButton icon="arrowLeft" aria-label="Back to all filters" onClick={() => { if (view === 'price') commitPrice(); setView('list'); }} />
            <h3 id="filter-group-title">{openGroup.label}</h3>
          </SubHead>

          {view === 'category' && (
            <Options>
              <li>
                <label>
                  <input type="radio" name="filter-category" checked={draft.category === scope.category} onChange={() => set({ category: scope.category })} />
                  <span>All</span>
                </label>
              </li>
              {subcats.map((c) => (
                <li key={c.slug}>
                  <label>
                    <input type="radio" name="filter-category" checked={draft.category === c.slug} onChange={() => set({ category: c.slug })} />
                    <span>{c.name}</span>
                    <small>{c.count}</small>
                  </label>
                </li>
              ))}
            </Options>
          )}

          {view === 'price' && (
            <PriceBox>
              <label>
                From
                <div><Input type="number" inputMode="numeric" min={0} value={price.min} placeholder={String(facets?.price.min ?? 0)}
                  onChange={(e) => setPrice((p) => ({ ...p, min: e.target.value }))} onBlur={commitPrice} onKeyDown={(e) => e.key === 'Enter' && apply()} aria-label="Lowest price" /></div>
              </label>
              <label>
                To
                <div><Input type="number" inputMode="numeric" min={0} value={price.max} placeholder={String(facets?.price.max ?? '')}
                  onChange={(e) => setPrice((p) => ({ ...p, max: e.target.value }))} onBlur={commitPrice} onKeyDown={(e) => e.key === 'Enter' && apply()} aria-label="Highest price" /></div>
              </label>
              {facets && <p>Prices here run from {formatPrice(facets.price.min)} to {formatPrice(facets.price.max)}.</p>}
            </PriceBox>
          )}

          {view === 'stock' && (
            <Options>
              <li>
                <label>
                  <input type="checkbox" checked={draft.inStock} onChange={(e) => set({ inStock: e.target.checked })} />
                  <span>In stock</span>
                  {facets && <small>{facets.inStockCount}</small>}
                </label>
              </li>
            </Options>
          )}

          {attr && (
            <Options>
              {attr.options.map((o) => {
                const id = `${attr.key}:${o.value}`;
                return (
                  <li key={id}>
                    <label>
                      <input type="checkbox" checked={draft.filters.includes(id)} onChange={() => set({ filters: toggle(draft.filters, id) })} />
                      <span>{o.label}</span>
                      <small>{o.count}</small>
                    </label>
                  </li>
                );
              })}
            </Options>
          )}
        </section>
      )}
    </SideDrawer>
  );
}
