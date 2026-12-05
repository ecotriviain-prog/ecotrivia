import type { Cart } from '@ecotrivia/shared-utility';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cartApi } from '@/services';

const CART_STORAGE_KEY = 'ecotrivia.cartId';

interface CartContextValue {
  cart: Cart | null;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  updateItem: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  refresh: () => Promise<void>;
  /** The cart drawer (header bag, and after Add to cart). */
  drawerOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openCart = useCallback(() => setDrawerOpen(true), []);
  const closeCart = useCallback(() => setDrawerOpen(false), []);

  const ensureCart = useCallback(async (): Promise<Cart> => {
    const storedId = localStorage.getItem(CART_STORAGE_KEY);
    if (storedId) {
      try {
        return await cartApi.get(storedId);
      } catch {
        // Cart no longer exists (deleted, or an id from before the database) — create a new one.
      }
    }
    const created = await cartApi.create();
    localStorage.setItem(CART_STORAGE_KEY, created.id);
    return created;
  }, []);

  const refresh = useCallback(async () => setCart(await ensureCart()), [ensureCart]);

  useEffect(() => {
    refresh().catch(() => setCart(null));
  }, [refresh]);

  const addItem = useCallback(
    async (variantId: string, quantity = 1) => {
      const current = cart ?? (await ensureCart());
      setCart(await cartApi.addItem(current.id, variantId, quantity));
    },
    [cart, ensureCart],
  );

  const updateItem = useCallback(
    async (variantId: string, quantity: number) => {
      if (cart) setCart(await cartApi.updateItem(cart.id, variantId, quantity));
    },
    [cart],
  );

  const removeItem = useCallback(
    async (variantId: string) => {
      if (cart) setCart(await cartApi.removeItem(cart.id, variantId));
    },
    [cart],
  );

  const value = useMemo(
    () => ({ cart, addItem, updateItem, removeItem, refresh, drawerOpen, openCart, closeCart }),
    [cart, addItem, updateItem, removeItem, refresh, drawerOpen, openCart, closeCart],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
