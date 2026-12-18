import type { HomeSection, Product } from '@ecotrivia/shared-utility';
import { ProductCard, ProductCardSkeleton, Rail } from '@/components';
import { peekQuery, useQuery } from '@/hooks/useQuery';
import { useInView } from '@/hooks/useInView';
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
        more: s.categorySlug ? PATHS.category(s.categorySlug) : PATHS.shop,
      };
    default:
      return { load: async () => await productsApi.featured(), more: PATHS.shop };
  }
}

/** Phones show two cards and a bit of the third, like the shop grid's two columns. */
const PER_VIEW = { lg: 4, md: 3, sm: 2.3, xs: 2.15 };

/** Enough skeleton cards to fill the row on a wide screen. */
const SKELETONS = 5;

/**
 * PRODUCTS: a sliding row of product cards with "View all" under it.
 * The products load only as the row nears the screen; until then it holds its place with skeleton cards.
 */
export function ProductRow({ section }: { section: HomeSection }) {
  const { load, more } = sourceOf(section);
  const [near, inView] = useInView<HTMLDivElement>();
  // Already loaded on an earlier visit: show it straight away, wherever the row is.
  const key = `product-row:${section.id}`;
  const { data, error } = useQuery(inView || peekQuery(key) ? key : null, load);
  // In-stock first (keeping each group's order), then trimmed to the row's size.
  const products = data && [...data.filter((p) => p.inStock), ...data.filter((p) => !p.inStock)].slice(0, section.config.limit ?? 8);

  // Nothing to show (or the call failed): leave the row out rather than show an empty shelf.
  if (error || (products && !products.length)) return null;

  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle} more={{ to: more, label: 'View all' }}>
      <div ref={near} aria-busy={!products}>
        <Rail label={section.title ?? 'Products'} perView={PER_VIEW} dots>
          {products
            ? products.map((p) => <ProductCard key={p.id} product={p} />)
            : Array.from({ length: Math.min(SKELETONS, section.config.limit ?? 8) }, (_, i) => <ProductCardSkeleton key={i} />)}
        </Rail>
      </div>
    </SectionShell>
  );
}
