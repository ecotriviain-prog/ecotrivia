import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { clearProductFeeds } from '@/app/shop/useProductFeed';
import { invalidateQueries } from '@/hooks/useQuery';
import { BrandLogo, Icon, NavProgress, Text } from '@/components';
import { useAuth } from '@/context';
import { PATHS } from '@/router/paths';
import { ADMIN_NAV } from './adminNav';
import {
  Brand,
  BrandTitle,
  Content,
  Footer,
  FooterLink,
  LogoutButton,
  Nav,
  NavLabel,
  NavLink,
  Shell,
  Sidebar,
} from './AdminLayout.style';

/** Admin shell: sidebar with one entry per admin section, page content on the right. */
export function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  // The storefront keeps data between pages; after an admin visit, show the store as just edited.
  useEffect(() => () => {
    invalidateQueries();
    clearProductFeeds();
  }, []);

  return (
    <Shell>
      <NavProgress />
      <Sidebar>
        <Brand to={PATHS.admin}>
          <BrandLogo variant="mark" height={40} />
          <BrandTitle>
            Admin
            <Text as="span" variant="bodySm" tone="muted">Store management</Text>
          </BrandTitle>
        </Brand>

        <Nav aria-label="Admin sections">
          {ADMIN_NAV.map((item) => (
            <NavLink key={item.to} to={item.to}>
              <Icon name={item.icon} size={20} />
              <NavLabel>
                {item.label}
                <span>{item.description}</span>
              </NavLabel>
            </NavLink>
          ))}
        </Nav>

        <Footer>
          <FooterLink to={PATHS.home}>
            <Icon name="home" size={18} /> View store
          </FooterLink>
          <Text variant="bodySm" tone="muted">{user?.email}</Text>
          <LogoutButton type="button" onClick={logout}>
            <Icon name="logout" size={18} /> Log out
          </LogoutButton>
        </Footer>
      </Sidebar>

      <Content>
        <Outlet />
      </Content>
    </Shell>
  );
}
