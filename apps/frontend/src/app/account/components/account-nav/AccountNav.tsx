import { Icon, type IconName } from '@/components';
import { PATHS } from '@/router/paths';
import { Item, LogoutButton, Nav } from './AccountNav.style';

const ITEMS: { to: string; label: string; icon: IconName }[] = [
  { to: PATHS.accountOrders, label: 'My Orders', icon: 'package' },
  { to: PATHS.accountWishlist, label: 'My Wishlist', icon: 'heart' },
  { to: PATHS.accountAddresses, label: 'My Addresses', icon: 'pin' },
  { to: PATHS.accountSettings, label: 'Account Settings', icon: 'settings' },
];

/** The account sections: a menu down the side on wide screens, a row of tabs to swipe on phones. */
export function AccountNav({ onLogout }: { onLogout: () => void }) {
  return (
    <Nav aria-label="Your account">
      {ITEMS.map((i) => (
        <Item key={i.to} to={i.to}>
          <Icon name={i.icon} size={22} />
          <span>{i.label}</span>
        </Item>
      ))}
      <LogoutButton type="button" onClick={onLogout}>
        <Icon name="logout" size={22} />
        <span>Logout</span>
      </LogoutButton>
    </Nav>
  );
}
