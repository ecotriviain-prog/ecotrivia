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
import { SearchPanel } from '../search-panel';
import {
  Bar,
  CompactActions,
  DesktopActions,
  DrawerAccount,
  Logo,
  MenuToggle,
  NotOnPhone,
  PhoneOnly,
  SearchForm,
  Top,
  VirtualStoreLink,
} from './Header.style';

interface Props {
  /** The ☰ drawer; its state lives in the layout so the phone tab bar can open it too. */
  menuOpen: boolean;
  onMenuOpen: () => void;
  onMenuClose: () => void;
}

const EXTRA_LINKS = [{ to: PATHS.virtualStore, label: 'Virtual store (3D)', icon: 'box' as const }];

/**
 * Store header. Desktop: logo · search · icons, then the admin-managed menu bar.
 * Tablet: ☰ opens the same menu in a drawer. Phone: one slim row (☰ · logo · search · cart);
 * search opens a full-screen panel, and account / menu also sit in the bottom tab bar.
 */
export function Header({ menuOpen, onMenuOpen, onMenuClose }: Props) {
  const { cart, openCart } = useCart();
  const { user, logout } = useAuth();
  const { openAuth } = useAuthModal();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const menu = useNavMenu();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchTerm = new URLSearchParams(search).get('search') ?? '';

  // Any navigation closes the search panel.
  useEffect(() => setSearchOpen(false), [pathname, search]);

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
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            onClick={onMenuOpen}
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
            <PhoneOnly
              icon="search"
              aria-label="Search"
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen(true)}
            />
            <NotOnPhone icon="box" aria-label="Virtual store" onClick={() => navigate(PATHS.virtualStore)} />
            <NotOnPhone icon="user" aria-label={user ? 'My account' : 'Sign in'} onClick={goAccount} />
            <IconButton icon="cart" aria-label={cartLabel} count={cart?.itemCount} aria-haspopup="dialog" onClick={openCart} />
          </CompactActions>
        </Top>
      </Container>

      {!!menu?.length && <MainMenu items={menu} />}

      <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} initialTerm={searchTerm} browse={menu} />

      <MenuDrawer
        open={menuOpen}
        onClose={onMenuClose}
        items={menu}
        extraLinks={EXTRA_LINKS}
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
              <Button variant="ghost" startIcon="logout" fullWidth onClick={() => { onMenuClose(); logout(); }}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button fullWidth onClick={() => { onMenuClose(); openAuth('login'); }}>Sign in</Button>
              <Button variant="outlined" fullWidth onClick={() => { onMenuClose(); openAuth('register'); }}>
                Create account
              </Button>
            </>
          )
        }
      />
    </Bar>
  );
}
