import { FREE_SHIPPING_THRESHOLD, formatPrice } from '@e-garden/shared-utility';
import { PATHS } from '@/router/paths';
import { Container } from '../container';
import { Bottom, Brand, BrandName, ColumnTitle, FooterLink, Grid, LinkList, Muted, Wrapper } from './Footer.style';

const SHOP_LINKS = [
  { label: 'Planters & Pots', slug: 'planters-pots' },
  { label: 'Garden Tools', slug: 'garden-tools' },
  { label: 'Seeds & Bulbs', slug: 'seeds-bulbs' },
  { label: 'Garden Lighting', slug: 'garden-lighting' },
];

export function Footer() {
  return (
    <Wrapper>
      <Container>
        <Grid>
          <Brand>
            <BrandName>E-Garden</BrandName>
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
              <li><FooterLink to={PATHS.login}>Sign in</FooterLink></li>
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
        <Bottom>© {new Date().getFullYear()} E-Garden. All rights reserved.</Bottom>
      </Container>
    </Wrapper>
  );
}
