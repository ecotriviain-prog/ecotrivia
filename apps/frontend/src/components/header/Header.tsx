import { FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth, useAuthModal, useCart } from '@/context';
import { PATHS } from '@/router/paths';
import { BRAND_NAME, BrandLogo } from '../brand-logo';
import { Container } from '../container';
import { Icon } from '../icon';
import { IconButton } from '../icon-button';
import { NavPill } from '../nav-pill';
import { SearchInput } from '../search-input';
import { Actions, Bar, Inner, Logo, Nav, NavItem, SearchForm } from './Header.style';

const NAV_LINKS: { label: string; category: string | null }[] = [
  { label: 'Shop all', category: null },
  { label: 'Planters', category: 'planters-pots' },
  { label: 'Tools', category: 'garden-tools' },
  { label: 'Decor', category: 'outdoor-decor' },
];

export function Header() {
  const { cart } = useCart();
  const { user, logout } = useAuth();
  const { openAuth } = useAuthModal();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const activeCategory = new URLSearchParams(search).get('category');
  /** NavLink ignores the query string, so category links need their own active check. */
  const navClass = (category: string | null) =>
    pathname === PATHS.shop && activeCategory === category ? 'active' : '';

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const term = new FormData(e.currentTarget).get('search')?.toString().trim();
    navigate(term ? `${PATHS.shop}?search=${encodeURIComponent(term)}` : PATHS.shop);
  };

  return (
    <Bar>
      <Container>
        <Inner>
          <Logo to={PATHS.home} aria-label={`${BRAND_NAME} home`}>
            <BrandLogo height={52} />
          </Logo>

          <Nav aria-label="Main">
            {NAV_LINKS.map((link) => (
              <NavItem
                key={link.label}
                to={link.category ? PATHS.category(link.category) : PATHS.shop}
                className={navClass(link.category)}
              >
                {link.label}
              </NavItem>
            ))}
          </Nav>

          <SearchForm role="search" onSubmit={handleSearch}>
            <SearchInput name="search" placeholder="Search planters, tools, seeds…" aria-label="Search products" />
          </SearchForm>

          <Actions>
            <NavPill>
              <IconButton
                icon="home"
                aria-label="Home"
                variant={pathname === PATHS.home ? 'primary' : 'ghost'}
                onClick={() => navigate(PATHS.home)}
              />
              <IconButton
                icon="user"
                aria-label={user ? 'My account' : 'Sign in'}
                variant={pathname === PATHS.account ? 'primary' : 'ghost'}
                onClick={() => (user ? navigate(PATHS.account) : openAuth('login'))}
              />
              <IconButton
                icon="cart"
                aria-label={`Cart, ${cart?.itemCount ?? 0} items`}
                count={cart?.itemCount}
                variant={pathname === PATHS.cart ? 'primary' : 'ghost'}
                onClick={() => navigate(PATHS.cart)}
              />
              {user?.role === 'ADMIN' && (
                <IconButton icon="dashboard" aria-label="Admin" onClick={() => navigate(PATHS.admin)} />
              )}
              {user && <IconButton icon="logout" aria-label="Log out" onClick={logout} />}
            </NavPill>
          </Actions>
        </Inner>
      </Container>
    </Bar>
  );
}
