import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer, Header } from '@/components';
import { Main, Shell } from './MainLayout.style';

export function MainLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Shell>
      <Header />
      <Main>
        <Outlet />
      </Main>
      <Footer />
    </Shell>
  );
}
