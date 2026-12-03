import { ReactNode } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button, Container, Loader, StatusMessage } from '@/components';
import { useAuth } from '@/context';
import { PATHS } from './paths';

/**
 * Gate for /admin. The API enforces ADMIN on every /api/admin/* call as well —
 * this guard only keeps non-admins from seeing the admin screens.
 */
export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!ready) return <Loader />;
  if (!user) return <Navigate to={PATHS.adminLogin} replace state={{ from: location.pathname }} />;
  if (user.role !== 'ADMIN') {
    return (
      <Container>
        <StatusMessage
          tone="error"
          title="Admins only"
          action={
            <Button onClick={() => navigate(PATHS.adminLogin, { state: { from: location.pathname } })}>
              Sign in as admin
            </Button>
          }
        >
          You're signed in as {user.email}, which doesn't have admin access.
        </StatusMessage>
      </Container>
    );
  }
  return <>{children}</>;
}
