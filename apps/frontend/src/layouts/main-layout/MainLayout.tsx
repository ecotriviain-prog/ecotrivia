import { Outlet } from 'react-router-dom';
import { CustomerAuthModal } from '@/app/auth';
import { useScrollRestoration } from '@/hooks/useScrollRestoration';
import { AnnouncementBar, CartDrawer, Footer, Header, WhatsAppButton } from '@/components';
import { Main, Shell } from './MainLayout.style';

export function MainLayout() {
  useScrollRestoration();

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
