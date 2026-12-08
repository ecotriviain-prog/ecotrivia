import { FormEvent, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth, useAuthModal, useCart } from '@/context';
import { useNavMenu } from '@/hooks/useNavMenu';
import { PATHS } from '@/router/paths';
import { BRAND_NAME, BrandLogo } from '../brand-logo';
import { Button } from '../button';
import { Container } from '../container';
import { Icon } from '../icon';
import { IconButton } from '../icon-button';
import { MainMenu } from '../main-menu';
import { MenuDrawer } from '../menu-drawer';
import { NavPill } from '../nav-pill';
import { SearchInput } from '../search-input';
import {
  Bar,
  CompactActions,
  DesktopActions,
  DrawerAccount,
  Logo,
  MenuToggle,
  MobileSearch,
  SearchForm,
  Top,
  VirtualStoreLink,
} from './Header.style';

/**
 * Store header. Desktop: logo · search · icons, then the admin-managed menu bar.
 * Tablet / phone: ☰ opens the same menu in a drawer; on phones search drops to its own row.
 */
export function Header() {
  const { cart, openCart } = useCart();
  const { user, logout } = useAuth();
  const { openAuth } = useAuthModal();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const menu = useNavMenu();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchTerm = new URLSearchParams(search).get('search') ?? '';

  // Any navigation closes the drawer.
  useEffect(() => setDrawerOpen(false), [pathname, search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const term = new FormData(e.currentTarget).get('search')?.toString().trim();
    navigate(term ? `${PATHS.shop}?search=${encodeURIComponent(term)}` : PATHS.shop);
  };

  const goAccount = () => (user ? navigate(PATHS.account) : openAuth('login'));
  const cartLabel = `Cart, ${cart?.itemCount ?? 0} items`;

  const searchField = (
    <SearchInput
      key={searchTerm}
      name="search"
      defaultValue={searchTerm}
      placeholder="Search planters, tools, seeds…"
      aria-label="Search products"
    />
  );

  return (
    <Bar $scrolled={scrolled}>
      <Container>
        <Top>
          <MenuToggle
            icon="menu"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-haspopup="dialog"
            onClick={() => setDrawerOpen(true)}
          />

          <Logo to={PATHS.home} aria-label={`${BRAND_NAME} home`}>
            <BrandLogo height={52} />
          </Logo>

          <SearchForm role="search" onSubmit={handleSearch}>
            {searchField}
          </SearchForm>

          <VirtualStoreLink to={PATHS.virtualStore} aria-label="Virtual store: walk through the shop in 3D" title="Walk through the shop in 3D">
            <Icon name="box" size={18} />
            <span>Virtual store</span>
          </VirtualStoreLink>

          <DesktopActions>
            <NavPill>
              <IconButton
                icon="user"
                aria-label={user ? 'My account' : 'Sign in'}
                variant={pathname === PATHS.account ? 'primary' : 'ghost'}
                onClick={goAccount}
              />
              <IconButton
                icon="cart"
                aria-label={cartLabel}
                count={cart?.itemCount}
                variant={pathname === PATHS.cart ? 'primary' : 'ghost'}
                aria-haspopup="dialog"
                onClick={openCart}
              />
              {user?.role === 'ADMIN' && (
                <IconButton icon="dashboard" aria-label="Admin" onClick={() => navigate(PATHS.admin)} />
              )}
              {user && <IconButton icon="logout" aria-label="Log out" onClick={logout} />}
            </NavPill>
          </DesktopActions>

          <CompactActions>
            <IconButton icon="box" aria-label="Virtual store" onClick={() => navigate(PATHS.virtualStore)} />
            <IconButton icon="user" aria-label={user ? 'My account' : 'Sign in'} onClick={goAccount} />
            <IconButton icon="cart" aria-label={cartLabel} count={cart?.itemCount} aria-haspopup="dialog" onClick={openCart} />
          </CompactActions>
        </Top>

        <MobileSearch role="search" onSubmit={handleSearch}>
          {searchField}
        </MobileSearch>
      </Container>

      {!!menu?.length && <MainMenu items={menu} />}

      <MenuDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        items={menu}
        footer={
          user ? (
            <>
              <DrawerAccount>
                Signed in as <strong>{user.name}</strong>
              </DrawerAccount>
              <Button variant="outlined" startIcon="user" fullWidth onClick={() => navigate(PATHS.account)}>
                My account
              </Button>
              {user.role === 'ADMIN' && (
                <Button variant="outlined" startIcon="dashboard" fullWidth onClick={() => navigate(PATHS.admin)}>
                  Admin
                </Button>
              )}
              <Button variant="ghost" startIcon="logout" fullWidth onClick={() => { setDrawerOpen(false); logout(); }}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button fullWidth onClick={() => { setDrawerOpen(false); openAuth('login'); }}>Sign in</Button>
              <Button variant="outlined" fullWidth onClick={() => { setDrawerOpen(false); openAuth('register'); }}>
                Create account
              </Button>
            </>
          )
        }
      />
    </Bar>
  );
}
