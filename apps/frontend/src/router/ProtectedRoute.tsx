import { ReactNode, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Button, Container, Loader, StatusMessage } from '@/components';
import { useAuth, useAuthModal } from '@/context';

/** Signed-out visitors see a prompt and the sign-in modal; after signing in they land back here. */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const { openAuth } = useAuthModal();
  const { pathname } = useLocation();

  useEffect(() => {
    if (ready && !user) openAuth('login', pathname);
  }, [ready, user, openAuth, pathname]);

  if (!ready) return <Loader />;
  if (!user) {
    return (
      <Container>
        <StatusMessage
          icon="user"
          title="Sign in to continue"
          action={<Button onClick={() => openAuth('login', pathname)}>Sign in</Button>}
        >
          You need an EcoTrivia account to see this page.
        </StatusMessage>
      </Container>
    );
  }
  return <>{children}</>;
}
