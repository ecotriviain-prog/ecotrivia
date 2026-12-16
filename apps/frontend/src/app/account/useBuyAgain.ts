import type { Order } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { useCart } from '@/context';

/** Puts every line of an order back in the cart and opens it; says so if some items can't be bought any more. */
export function useBuyAgain(order: Order) {
  const { addItem, openCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string>();

  const buyAgain = async () => {
    setAdding(true);
    setError(undefined);
    const lines = order.items.filter((i) => i.variantId);
    const results = await Promise.allSettled(
      lines.map((i) =>
        addItem(i.variantId, i.quantity, { productId: i.productId, slug: i.slug, name: i.name, variantName: i.variantName, unitPrice: i.unitPrice, imageUrl: i.imageUrl }),
      ),
    );
    setAdding(false);
    const failed = results.filter((r) => r.status === 'rejected').length;
    if (failed < lines.length) openCart();
    if (failed || lines.length < order.items.length) {
      setError(failed === lines.length ? 'These items are no longer available.' : 'Some items are no longer available, so they weren’t added.');
    }
  };

  return { buyAgain, adding, error };
}
