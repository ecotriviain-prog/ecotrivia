import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CustomerAuthModal } from '@/app/auth';
import { useScrollRestoration } from '@/hooks/useScrollRestoration';
import { AnnouncementBar, BottomNav, CartDrawer, Footer, Header, NavProgress, WhatsAppButton } from '@/components';
import { prefetchStorefront } from '@/router/storefrontPages';
import { Main, Shell } from './MainLayout.style';

export function MainLayout() {
  useScrollRestoration();
  useEffect(() => prefetchStorefront(), []);

  // The ☰ menu drawer: opened from the header and from the phone tab bar; any navigation closes it.
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname, search } = useLocation();
  useEffect(() => setMenuOpen(false), [pathname, search]);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <Shell>
      <NavProgress />
      <AnnouncementBar />
      <Header menuOpen={menuOpen} onMenuOpen={openMenu} onMenuClose={closeMenu} />
      <Main>
        <Outlet />
      </Main>
      <Footer />
      <WhatsAppButton />
      <BottomNav menuOpen={menuOpen} onMenu={openMenu} />
      <CartDrawer />
      <CustomerAuthModal />
    </Shell>
  );
}
