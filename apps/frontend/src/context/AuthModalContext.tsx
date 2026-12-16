import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';

export type AuthView = 'login' | 'register';

interface AuthModalContextValue {
  /** Which tab of the customer sign-in modal is open; null = closed. */
  view: AuthView | null;
  /** Where to go after a successful sign-in (e.g. the protected page that asked for it). */
  redirectTo?: string;
  /** Why the dialog opened, shown above the form, e.g. "Create an account to save Snake Plant to your wishlist." */
  reason?: string;
  openAuth: (view?: AuthView, redirectTo?: string, reason?: string) => void;
  setView: (view: AuthView) => void;
  /** Closes after signing in. */
  closeAuth: () => void;
  /** Closes because the shopper gave up (×, Esc, backdrop): whatever was waiting for the sign-in is dropped. */
  dismissAuth: () => void;
  /** Goes up by one on every dismissAuth, for others to notice. */
  dismissals: number;
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

/** State for the customer sign-in / sign-up modal. The modal itself is rendered by MainLayout. */
export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [view, setViewState] = useState<AuthView | null>(null);
  const [redirectTo, setRedirectTo] = useState<string>();
  const [reason, setReason] = useState<string>();
  const [dismissals, setDismissals] = useState(0);

  const openAuth = useCallback((next: AuthView = 'login', to?: string, why?: string) => {
    setRedirectTo(to);
    setReason(why);
    setViewState(next);
  }, []);
  const setView = useCallback((next: AuthView) => setViewState(next), []);
  const closeAuth = useCallback(() => setViewState(null), []);
  const dismissAuth = useCallback(() => {
    setViewState(null);
    setDismissals((n) => n + 1);
  }, []);

  const value = useMemo(
    () => ({ view, redirectTo, reason, openAuth, setView, closeAuth, dismissAuth, dismissals }),
    [view, redirectTo, reason, openAuth, setView, closeAuth, dismissAuth, dismissals],
  );
  return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>;
}

export function useAuthModal() {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error('useAuthModal must be used inside <AuthModalProvider>');
  return ctx;
}
