import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { CustomerAuthModal } from '@/app/auth';
import { useScrollRestoration } from '@/hooks/useScrollRestoration';
import { AnnouncementBar, CartDrawer, Footer, Header, NavProgress, WhatsAppButton } from '@/components';
import { prefetchStorefront } from '@/router/storefrontPages';
import { Main, Shell } from './MainLayout.style';

export function MainLayout() {
  useScrollRestoration();
  useEffect(() => prefetchStorefront(), []);

  return (
    <Shell>
      <NavProgress />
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
