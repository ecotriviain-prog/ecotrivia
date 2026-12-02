import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader } from '@/components';
import { useAuth } from '@/context';
import { PATHS } from './paths';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loader />;
  if (!user) return <Navigate to={PATHS.login} replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
