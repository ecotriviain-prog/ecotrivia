import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthView, useAuthModal } from '@/context';
import { PATHS } from '@/router/paths';

/**
 * /login and /register are kept as shareable links: they open the sign-in modal
 * over the home page instead of being separate pages.
 */
export function AuthEntry({ view }: { view: AuthView }) {
  const { openAuth } = useAuthModal();
  const from = (useLocation().state as { from?: string } | null)?.from;

  useEffect(() => {
    openAuth(view, from);
  }, [openAuth, view, from]);

  return <Navigate to={PATHS.home} replace />;
}
