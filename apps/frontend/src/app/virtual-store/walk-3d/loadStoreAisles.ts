import { categoriesApi, productsApi } from '@/services';
import type { StoreAisle } from './scene/Aisle';
import { SHELF_BOARDS, SLOTS_PER_ROW } from './scene/layout';

/** Products one aisle can show: both sides, every shelf. */
const PER_AISLE = SLOTS_PER_ROW * SHELF_BOARDS.length * 2;
const MAX_AISLES = 8;

/** One aisle per top-level category that has products in stock, in the store's category order. */
export async function loadStoreAisles(): Promise<StoreAisle[]> {
  const categories = (await categoriesApi.list()).filter((c) => !c.parentId);
  const lists = await Promise.all(
    categories.map((c) =>
      productsApi.list({ category: c.slug, pageSize: PER_AISLE, inStock: true }).then((r) => r.items).catch(() => []),
    ),
  );
  return categories
    .map((category, i) => ({ category, products: lists[i] }))
    .filter((a) => a.products.length > 0)
    .slice(0, MAX_AISLES);
}
