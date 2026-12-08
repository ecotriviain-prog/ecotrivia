import { formatPrice, Product } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Button, IconButton, LoadError, ProductImage } from '@/components';
import { Skeleton } from '@/components/skeleton';
import { useQuery } from '@/hooks/useQuery';
import { productsApi } from '@/services';
import { Body, Chip, Chips, Empty, Grid, Head, More, Sheet, Tile } from './CatalogSheet.style';

export interface SheetCategory {
  slug: string;
  name: string;
}

interface Props {
  /** The table you're at. */
  category: SheetCategory;
  /** Its area (e.g. "Plants"), for the heading and the chips. */
  area?: string;
  /** The other tables in the same area, as chips. */
  siblings: SheetCategory[];
  onPick: (slug: string) => void;
  onSelect: (product: Product) => void;
  onClose: () => void;
}

const PAGE = 24;

/**
 * The real products of the table you walked up to, on frosted glass over the store:
 * switch subcategory with the chips, tap a product to see it and add it to the cart.
 */
export function CatalogSheet({ category, area, siblings, onPick, onSelect, onClose }: Props) {
  const [size, setSize] = useState(PAGE);
  useEffect(() => setSize(PAGE), [category.slug]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const { data, error, loading, retry } = useQuery(`store-sheet:${category.slug}:${size}`, () =>
    productsApi.list({ category: category.slug, pageSize: Math.min(size, 100) }));
  const items = data?.items ?? [];
  const total = data?.total;

  return (
    <Sheet aria-label={`${category.name} products`}>
      <Head>
        <div>
          {area && <small>{area}</small>}
          <h2>{category.name}</h2>
          <p>{total === undefined ? 'Loading…' : total === 0 ? 'Coming soon' : `${total} ${total === 1 ? 'product' : 'products'}`}</p>
        </div>
        <IconButton icon="close" aria-label="Back to the store" onClick={onClose} />
      </Head>
      {siblings.length > 1 && (
        <Chips role="tablist" aria-label={`${area ?? 'Section'} categories`}>
          {siblings.map((s) => (
            <Chip key={s.slug} type="button" role="tab" aria-selected={s.slug === category.slug} $on={s.slug === category.slug} onClick={() => onPick(s.slug)}>
              {s.name}
            </Chip>
          ))}
        </Chips>
      )}
      <Body>
        {error ? (
          <LoadError title={`We couldn't load ${category.name}`} error={error} onRetry={retry} />
        ) : loading && !items.length ? (
          <Grid aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => <li key={i}><Skeleton $height="190px" /></li>)}
          </Grid>
        ) : total === 0 ? (
          <Empty>Products for {category.name} are on their way. Have a look round the other tables meanwhile.</Empty>
        ) : (
          <>
            <Grid>
              {items.map((p) => {
                const price = `${p.maxPrice > p.price ? 'from ' : ''}${formatPrice(p.price)}`;
                return (
                  <li key={p.id}>
                    <Tile type="button" onClick={() => onSelect(p)} aria-label={`${p.name}, ${price}`}>
                      <div><ProductImage photo={p.photos[0]} sizes="160px" alt="" /></div>
                      <span>{p.name}</span>
                      <strong>{price}</strong>
                    </Tile>
                  </li>
                );
              })}
            </Grid>
            {total !== undefined && items.length < total && size < 100 && (
              <More><Button variant="outlined" onClick={() => setSize((n) => n + PAGE)} disabled={loading}>Show more</Button></More>
            )}
          </>
        )}
      </Body>
    </Sheet>
  );
}
