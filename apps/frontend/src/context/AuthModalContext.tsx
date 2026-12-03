import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';

export type AuthView = 'login' | 'register';

interface AuthModalContextValue {
  /** Which tab of the customer sign-in modal is open; null = closed. */
  view: AuthView | null;
  /** Where to go after a successful sign-in (e.g. the protected page that asked for it). */
  redirectTo?: string;
  openAuth: (view?: AuthView, redirectTo?: string) => void;
  setView: (view: AuthView) => void;
  closeAuth: () => void;
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

/** State for the customer sign-in / sign-up modal. The modal itself is rendered by MainLayout. */
export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [view, setViewState] = useState<AuthView | null>(null);
  const [redirectTo, setRedirectTo] = useState<string>();

  const openAuth = useCallback((next: AuthView = 'login', to?: string) => {
    setRedirectTo(to);
    setViewState(next);
  }, []);
  const setView = useCallback((next: AuthView) => setViewState(next), []);
  const closeAuth = useCallback(() => setViewState(null), []);

  const value = useMemo(
    () => ({ view, redirectTo, openAuth, setView, closeAuth }),
    [view, redirectTo, openAuth, setView, closeAuth],
  );
  return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>;
}

export function useAuthModal() {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error('useAuthModal must be used inside <AuthModalProvider>');
  return ctx;
}
