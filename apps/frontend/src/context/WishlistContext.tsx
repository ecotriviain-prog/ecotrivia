import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { wishlistApi } from '@/services';
import { useAuth } from './AuthContext';
import { useAuthModal } from './AuthModalContext';

/** A guest's tap on a heart, kept while they sign up (survives the Google round trip). */
const PENDING_KEY = 'ecotrivia.wishlist.pending';

interface WishItem {
  id: string;
  name: string;
}

export interface WishlistToast {
  /** Changes on every message, so the same text shows again. */
  key: number;
  kind: 'saved' | 'removed' | 'error';
  text: string;
}

interface WishlistContextValue {
  /** Saved product ids; empty when signed out. */
  ids: Set<string>;
  /** True once the signed-in shopper's ids have arrived. */
  loaded: boolean;
  count: number;
  has: (productId: string) => boolean;
  /** Saves or removes. A guest is asked to sign up first and the product is saved once they have. */
  toggle: (product: WishItem) => void;
  toast: WishlistToast | null;
  hideToast: () => void;
  /** Re-reads the ids (e.g. after the wishlist page removed something). */
  refresh: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

const readPending = (): WishItem | undefined => {
  try {
    return JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? 'null') ?? undefined;
  } catch {
    return undefined;
  }
};

/** The signed-in shopper's wishlist ids, shared by every heart on the page. Changes show at once and are confirmed by the server. */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const { openAuth, dismissals } = useAuthModal();
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<WishlistToast | null>(null);
  const [loaded, setLoaded] = useState(false);
  const idsRef = useRef(ids);
  idsRef.current = ids;

  const say = useCallback((kind: WishlistToast['kind'], text: string) => setToast({ key: Date.now(), kind, text }), []);
  const hideToast = useCallback(() => setToast(null), []);

  const refresh = useCallback(async () => {
    const { productIds } = await wishlistApi.ids();
    setIds(new Set(productIds));
    setLoaded(true);
  }, []);

  const save = useCallback(
    async (item: WishItem, adding: boolean) => {
      const before = idsRef.current;
      const next = new Set(before);
      if (adding) next.add(item.id);
      else next.delete(item.id);
      setIds(next);
      try {
        const res = adding ? await wishlistApi.add(item.id) : await wishlistApi.remove(item.id);
        setIds(new Set(res.productIds));
        say(adding ? 'saved' : 'removed', adding ? 'Saved to your wishlist' : 'Removed from your wishlist');
      } catch (e) {
        setIds(before);
        say('error', (e as Error).message || 'That didn’t work. Please try again.');
      }
    },
    [say],
  );

  // Signed in (or out): load the hearts, then save what a guest tapped before signing up.
  useEffect(() => {
    if (!ready) return;
    if (!user) {
      setIds(new Set());
      setLoaded(false);
      return;
    }
    let live = true;
    (async () => {
      try {
        const { productIds } = await wishlistApi.ids();
        if (!live) return;
        setIds(new Set(productIds));
        idsRef.current = new Set(productIds);
        setLoaded(true);
      } catch {
        // Hearts stay empty; tapping one tries again.
      }
      const pending = readPending();
      if (pending && live) {
        sessionStorage.removeItem(PENDING_KEY);
        if (!idsRef.current.has(pending.id)) await save(pending, true);
        else say('saved', 'Already in your wishlist');
      }
    })();
    return () => {
      live = false;
    };
  }, [user?.id, ready]);

  // The guest closed the sign-up dialog: forget the heart they tapped.
  useEffect(() => {
    if (dismissals) sessionStorage.removeItem(PENDING_KEY);
  }, [dismissals]);

  const toggle = useCallback(
    (item: WishItem) => {
      if (!ready) return;
      if (!user) {
        sessionStorage.setItem(PENDING_KEY, JSON.stringify(item));
        openAuth('register', undefined, `Create an account or sign in to save ${item.name} to your wishlist.`);
        return;
      }
      void save(item, !idsRef.current.has(item.id));
    },
    [ready, user, openAuth, save],
  );

  const value = useMemo(
    () => ({ ids, loaded, count: ids.size, has: (id: string) => ids.has(id), toggle, toast, hideToast, refresh }),
    [ids, loaded, toggle, toast, hideToast, refresh],
  );
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside <WishlistProvider>');
  return ctx;
}
