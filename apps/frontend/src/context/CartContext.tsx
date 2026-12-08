import type { Cart, CartItem } from '@ecotrivia/shared-utility';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { cartApi } from '@/services';

const CART_STORAGE_KEY = 'ecotrivia.cartId';

/** What the cart line will look like, so it can show before the server answers. */
export type CartPreview = Omit<CartItem, 'variantId' | 'quantity'>;

/** The cart with `quantity` more of a variant, totals worked out the way the server does. */
function withAdded(cart: Cart, variantId: string, quantity: number, preview?: CartPreview): Cart | undefined {
  const existing = cart.items.find((i) => i.variantId === variantId);
  if (!existing && !preview) return undefined;
  const items = existing
    ? cart.items.map((i) => (i.variantId === variantId ? { ...i, quantity: i.quantity + quantity } : i))
    : [...cart.items, { ...preview!, variantId, quantity }];
  const subtotal = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);
  const freeOver = cart.freeDeliveryOver;
  const shipping = freeOver !== undefined && subtotal >= freeOver ? 0 : cart.shipping;
  return { ...cart, items, subtotal, shipping, total: subtotal + shipping, itemCount: cart.itemCount + quantity };
}

interface CartContextValue {
  cart: Cart | null;
  /** The cart couldn't be loaded (offline, server down); `refresh` tries again. */
  cartError?: Error;
  /**
   * With a `preview` the line shows (and the count rises) at once, and the server confirms behind it;
   * if it refuses, the cart goes back and `addError` says why.
   */
  addItem: (variantId: string, quantity?: number, preview?: CartPreview) => Promise<void>;
  /** Lines added but not yet confirmed by the server. */
  pending: ReadonlySet<string>;
  /** Why the last add failed (shown in the drawer); cleared by the next add. */
  addError?: string;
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
  const [cartError, setCartError] = useState<Error>();
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
  const [addError, setAddError] = useState<string>();
  // The latest cart, for adds made in quick succession (each builds on the one before).
  const cartRef = useRef<Cart | null>(null);
  cartRef.current = cart;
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

  const refresh = useCallback(async () => {
    setCartError(undefined);
    try {
      setCart(await ensureCart());
    } catch (e) {
      setCartError(e as Error);
      throw e;
    }
  }, [ensureCart]);

  useEffect(() => {
    refresh().catch(() => undefined);
  }, [refresh]);

  const addItem = useCallback(
    async (variantId: string, quantity = 1, preview?: CartPreview) => {
      setAddError(undefined);
      const shown = cartRef.current;
      const guess = shown ? withAdded(shown, variantId, quantity, preview) : undefined;
      if (guess) {
        cartRef.current = guess;
        setCart(guess);
        setPending((s) => new Set(s).add(variantId));
      }
      try {
        const current = shown ?? (await ensureCart());
        const saved = await cartApi.addItem(current.id, variantId, quantity);
        cartRef.current = saved;
        setCart(saved);
        setCartError(undefined);
      } catch (e) {
        setAddError(`${preview?.name ?? 'That item'} couldn't be added: ${(e as Error).message}`);
        if (guess) {
          // Back to what the server really holds (other adds may have landed meanwhile).
          await refresh().catch(() => shown && setCart(shown));
        }
        throw e;
      } finally {
        if (guess) setPending((s) => { const n = new Set(s); n.delete(variantId); return n; });
      }
    },
    [ensureCart, refresh],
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
    () => ({ cart, cartError, addItem, pending, addError, updateItem, removeItem, refresh, drawerOpen, openCart, closeCart }),
    [cart, cartError, addItem, pending, addError, updateItem, removeItem, refresh, drawerOpen, openCart, closeCart],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
