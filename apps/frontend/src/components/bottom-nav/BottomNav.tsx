import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, useAuthModal, useCart } from '@/context';
import { PATHS } from '@/router/paths';
import { Icon } from '../icon';
import { Count, Nav, Tab } from './BottomNav.style';

/** Pages with their own bar at the bottom (product: Add to cart) or that should stay focused (checkout). */
const HIDDEN_ON = [/^\/products\//, /^\/checkout/, /^\/orders\//];

/** Marks <html> while the bar is in use, so fixed buttons and the page end can make room (see GlobalStyles). */
const ATTR = 'data-bottom-nav';

interface Props {
  menuOpen: boolean;
  onMenu: () => void;
}

/** Phones only: Home · Menu · Cart · Account pinned to the bottom of the screen. */
export function BottomNav({ menuOpen, onMenu }: Props) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { cart, openCart, drawerOpen: cartOpen } = useCart();
  const { user } = useAuth();
  const { openAuth } = useAuthModal();
  const hidden = HIDDEN_ON.some((re) => re.test(pathname));

  useEffect(() => {
    if (hidden) return;
    document.documentElement.setAttribute(ATTR, '');
    return () => document.documentElement.removeAttribute(ATTR);
  }, [hidden]);

  if (hidden) return null;

  const count = cart?.itemCount ?? 0;
  const overlay = menuOpen || cartOpen;

  return (
    <Nav aria-label="Shortcuts">
      <Tab as={Link} to={PATHS.home} aria-current={pathname === PATHS.home && !overlay ? 'page' : undefined}>
        <Icon name="home" size={22} />
        <span>Home</span>
      </Tab>
      <Tab type="button" onClick={onMenu} aria-haspopup="dialog" aria-expanded={menuOpen} $active={menuOpen}>
        <Icon name="grid" size={22} />
        <span>Menu</span>
      </Tab>
      <Tab
        type="button"
        onClick={openCart}
        aria-haspopup="dialog"
        aria-label={`Cart, ${count} items`}
        $active={cartOpen || (pathname === PATHS.cart && !menuOpen)}
      >
        <Icon name="cart" size={22} />
        {count > 0 && <Count key={count} aria-hidden>{count > 99 ? '99+' : count}</Count>}
        <span aria-hidden>Cart</span>
      </Tab>
      <Tab
        type="button"
        onClick={() => (user ? navigate(PATHS.account) : openAuth('login'))}
        $active={pathname.startsWith(PATHS.account) && !overlay}
      >
        <Icon name="user" size={22} />
        <span>{user ? 'Account' : 'Sign in'}</span>
      </Tab>
    </Nav>
  );
}
