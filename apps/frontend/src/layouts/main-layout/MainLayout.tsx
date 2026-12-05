import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CustomerAuthModal } from '@/app/auth';
import { AnnouncementBar, CartDrawer, Footer, Header, WhatsAppButton } from '@/components';
import { Main, Shell } from './MainLayout.style';

export function MainLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Shell>
      <AnnouncementBar />
      <Header />
      <Main>
        <Outlet />
      </Main>
      <Footer />
      <WhatsAppButton />
      <CartDrawer />
      <CustomerAuthModal />
    </Shell>
  );
}
