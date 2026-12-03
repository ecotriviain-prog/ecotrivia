import { FREE_SHIPPING_THRESHOLD, formatPrice } from '@ecotrivia/shared-utility';
import { useAuth, useAuthModal } from '@/context';
import { PATHS } from '@/router/paths';
import { Container } from '../container';
import { BrandLogo } from '../brand-logo';
import { Bottom, Brand, ColumnTitle, FooterButton, FooterLink, Grid, LinkList, Muted, Wrapper } from './Footer.style';

const SHOP_LINKS = [
  { label: 'Planters & Pots', slug: 'planters-pots' },
  { label: 'Garden Tools', slug: 'garden-tools' },
  { label: 'Seeds & Bulbs', slug: 'seeds-bulbs' },
  { label: 'Garden Lighting', slug: 'garden-lighting' },
];

export function Footer() {
  const { user } = useAuth();
  const { openAuth } = useAuthModal();
  return (
    <Wrapper>
      <Container>
        <Grid>
          <Brand>
            <BrandLogo height={72} />
            <Muted>Everything your garden needs — planters, tools, seeds and decor, delivered to your door.</Muted>
            <Muted>Free shipping on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}.</Muted>
          </Brand>
          <div>
            <ColumnTitle>Shop</ColumnTitle>
            <LinkList>
              {SHOP_LINKS.map((l) => (
                <li key={l.slug}><FooterLink to={PATHS.category(l.slug)}>{l.label}</FooterLink></li>
              ))}
            </LinkList>
          </div>
          <div>
            <ColumnTitle>Account</ColumnTitle>
            <LinkList>
              <li><FooterLink to={PATHS.account}>My orders</FooterLink></li>
              <li><FooterLink to={PATHS.cart}>Cart</FooterLink></li>
              {!user && <li><FooterButton type="button" onClick={() => openAuth('login')}>Sign in</FooterButton></li>}
            </LinkList>
          </div>
          <div>
            <ColumnTitle>Help</ColumnTitle>
            <LinkList>
              <li><Muted>Shipping & returns</Muted></li>
              <li><Muted>Plant care guides</Muted></li>
              <li><Muted>Contact us</Muted></li>
            </LinkList>
          </div>
        </Grid>
        <Bottom>© {new Date().getFullYear()} EcoTrivia. All rights reserved.</Bottom>
      </Container>
    </Wrapper>
  );
}
