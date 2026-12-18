import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CustomerAuthModal } from '@/app/auth';
import { useDropPrerender } from '@/hooks/useDropPrerender';
import { useScrollRestoration } from '@/hooks/useScrollRestoration';
import {
  AnnouncementBar, BottomNav, CartDrawer, CheckoutHeader, Footer, Header, LocationSheet, NavProgress, QuickAddSheet, WhatsAppButton, WishlistToast,
} from '@/components';
import { LocationProvider, QuickAddProvider } from '@/context';
import { PATHS } from '@/router/paths';
import { prefetchStorefront } from '@/router/storefrontPages';
import { Main, Shell } from './MainLayout.style';
import { usePageMeta } from '@/hooks/usePageMeta';
import { isPrivatePage, privatePageMeta } from '@ecotrivia/shared-utility';

export function MainLayout() {
  useScrollRestoration();
  useDropPrerender();
  useEffect(() => prefetchStorefront(), []);

  // The ☰ menu drawer: opened from the header and from the phone tab bar; any navigation closes it (and search).
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname, search } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [pathname, search]);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  // The search panel: opened from the phone tab bar.
  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // Checkout keeps shoppers focused: a plain header, no announcements, footer or chat button.
  const checkout = pathname === PATHS.checkout;
  // Cart, checkout, account and sign-in pages: their own title, kept out of search results.
  usePageMeta(isPrivatePage(pathname) ? privatePageMeta(pathname) : undefined);
  // The server's schema.org data (price, stock, reviews) describes the page it was sent with: gone once the shopper moves on.
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (pathname !== firstPath.current) document.querySelectorAll('script[data-page-ld]').forEach((s) => s.remove());
  }, [pathname]);

  return (
    <LocationProvider>
      <QuickAddProvider>
        <Shell>
          <NavProgress />
          {checkout ? (
            <CheckoutHeader />
          ) : (
            <>
              <AnnouncementBar />
              <Header menuOpen={menuOpen} onMenuOpen={openMenu} onMenuClose={closeMenu} searchOpen={searchOpen} onSearchClose={closeSearch} />
            </>
          )}
          <Main>
            <Outlet />
          </Main>
          {!checkout && <Footer />}
          {!checkout && <WhatsAppButton />}
          <BottomNav menuOpen={menuOpen} onMenu={openMenu} searchOpen={searchOpen} onSearch={openSearch} />
          <CartDrawer />
          <QuickAddSheet />
          <LocationSheet />
          <CustomerAuthModal />
          <WishlistToast />
        </Shell>
      </QuickAddProvider>
    </LocationProvider>
  );
}
