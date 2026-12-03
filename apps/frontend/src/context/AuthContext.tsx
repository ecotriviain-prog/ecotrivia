import { useAuth as useClerkAuth, useClerk } from '@clerk/react';
import type { User } from '@ecotrivia/shared-utility';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '@/services';

interface AuthContextValue {
  /** Our user row (role, phone, …) for the Clerk session, or null when signed out. */
  user: User | null;
  /** False until Clerk has loaded and, if signed in, our user has been fetched. */
  ready: boolean;
  /** Re-reads the profile from Clerk into our DB, e.g. after sign-up. */
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Bridges Clerk's session to our API: whenever the Clerk user changes, fetch /auth/me. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, userId } = useClerkAuth();
  const clerk = useClerk();
  const [user, setUser] = useState<User | null>(null);
  /** The Clerk user id (or null) that `user` currently reflects. */
  const [loadedFor, setLoadedFor] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setUser(null);
      setLoadedFor(null);
      return;
    }
    let cancelled = false;
    authApi
      .me()
      .then((u) => !cancelled && setUser(u))
      .catch(() => !cancelled && setUser(null))
      .finally(() => !cancelled && setLoadedFor(userId));
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, userId]);

  const ready = isLoaded && loadedFor === (isSignedIn ? userId : null);

  const refresh = useCallback(async () => setUser(await authApi.sync()), []);
  const logout = useCallback(() => clerk.signOut(), [clerk]);

  const value = useMemo(() => ({ user, ready, refresh, logout }), [user, ready, refresh, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
