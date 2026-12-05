import type { Product } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { recentlyViewed, rememberViewed } from '@/hooks/useRecentlyViewed';
import { productsApi } from '@/services';
import { ProductShelf } from '../product-shelf';

/**
 * Products this browser opened, newest first. On a product page (`slug` given) that product is
 * left out and then remembered; elsewhere (the cart) the list is only shown.
 */
export function RecentlyViewed({ slug, exclude }: { slug?: string; exclude?: string[] }) {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const earlier = recentlyViewed().filter((s) => s !== slug && !exclude?.includes(s));
    if (slug) rememberViewed(slug);
    if (!earlier.length) return setProducts([]);
    let active = true;
    productsApi
      .list({ slugs: earlier, pageSize: earlier.length })
      .then((page) => {
        // Back in the order they were viewed; ones no longer on sale drop out.
        const bySlug = new Map(page.items.map((p) => [p.slug, p]));
        if (active) setProducts(earlier.flatMap((s) => bySlug.get(s) ?? []));
      })
      .catch(() => active && setProducts([]));
    return () => {
      active = false;
    };
  }, [slug, exclude?.join()]);

  return <ProductShelf title="Recently viewed" products={products} centered />;
}
