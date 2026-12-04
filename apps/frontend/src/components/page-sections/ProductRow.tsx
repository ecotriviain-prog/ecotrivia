import type { HomeSection, Product } from '@ecotrivia/shared-utility';
import { useCallback } from 'react';
import { ProductCard, Rail } from '@/components';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import { SectionShell } from './shared/SectionShell';

/** Where the row's products come from, and where "View all" goes. */
function sourceOf(s: HomeSection): { load: () => Promise<Product[]>; more: string } {
  const limit = s.config.limit ?? 8;
  // Fetch a few extra so sold-out products can step aside for ones people can buy.
  const pageSize = Math.min(limit * 3, 36);
  switch (s.config.source) {
    case 'NEWEST':
      return { load: async () => (await productsApi.list({ sort: 'newest', pageSize })).items, more: `${PATHS.shop}?sort=newest` };
    case 'SALE':
      return { load: async () => (await productsApi.list({ sale: true, pageSize })).items, more: `${PATHS.shop}?sale=1` };
    case 'CATEGORY':
      return {
        load: async () => (await productsApi.list({ category: s.categorySlug, pageSize })).items,
        more: PATHS.category(s.categorySlug ?? ''),
      };
    default:
      return { load: async () => await productsApi.featured(), more: PATHS.shop };
  }
}

/** PRODUCTS: a sliding row of product cards with "View all" under it. */
export function ProductRow({ section }: { section: HomeSection }) {
  const { load, more } = sourceOf(section);
  // Refetch only when the section itself changes.
  const fetcher = useCallback(load, [section.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const { data, error } = useAsync(fetcher, []);
  // In-stock first (keeping each group's order), then trimmed to the row's size.
  const products = data && [...data.filter((p) => p.inStock), ...data.filter((p) => !p.inStock)].slice(0, section.config.limit ?? 8);

  // Nothing to show (or the call failed): leave the row out rather than show an empty shelf.
  if (error || (products && !products.length)) return null;

  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle} more={{ to: more, label: 'View all' }}>
      <Rail label={section.title ?? 'Products'}>
        {(products ?? []).map((p) => <ProductCard key={p.id} product={p} />)}
      </Rail>
    </SectionShell>
  );
}
