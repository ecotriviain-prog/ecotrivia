import type { Product } from '@ecotrivia/shared-utility';
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';

interface QuickAddContextValue {
  /** The product whose options sheet is open, if any. */
  product: Product | null;
  openQuickAdd: (product: Product) => void;
  closeQuickAdd: () => void;
}

const QuickAddContext = createContext<QuickAddContextValue | null>(null);

/** Phones: the "choose options, then Confirm" sheet opened from product cards (see QuickAddSheet). */
export function QuickAddProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);
  const openQuickAdd = useCallback((p: Product) => setProduct(p), []);
  const closeQuickAdd = useCallback(() => setProduct(null), []);
  const value = useMemo(() => ({ product, openQuickAdd, closeQuickAdd }), [product, openQuickAdd, closeQuickAdd]);
  return <QuickAddContext.Provider value={value}>{children}</QuickAddContext.Provider>;
}

/** Null outside the storefront layout (cards there keep the plain Add to cart). */
export function useQuickAdd() {
  return useContext(QuickAddContext);
}
