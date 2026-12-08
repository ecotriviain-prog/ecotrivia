import type { Product } from '@ecotrivia/shared-utility';
import { productsApi } from '@/services';
import type { Zone } from './zones';

/** The products shown as dots in a zone: in stock, each source category's first few, no repeats. */
export async function loadZoneProducts(zone: Zone): Promise<Product[]> {
  const lists = await Promise.all(
    zone.products.map((s) =>
      productsApi.list({ category: s.category, pageSize: s.count, inStock: true }).then((r) => r.items).catch(() => []),
    ),
  );
  const seen = new Set<string>();
  return lists.flat().filter((p) => !seen.has(p.id) && seen.add(p.id));
}
