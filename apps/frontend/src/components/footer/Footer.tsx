import { formatPrice } from '@ecotrivia/shared-utility';
import { useAuth, useAuthModal } from '@/context';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { Container } from '../container';
import { BrandLogo } from '../brand-logo';
import { FooterNewsletter } from '../newsletter-form';
import { Bottom, Brand, ColumnTitle, FooterButton, FooterLink, Grid, LinkList, Muted, Wrapper } from './Footer.style';

const SHOP_LINKS = [
  { label: 'Plants', slug: 'plants' },
  { label: 'Seeds', slug: 'seeds' },
  { label: 'Pots', slug: 'pots' },
  { label: 'Plant Care', slug: 'plant-care' },
];

export function Footer() {
  const { user } = useAuth();
  const { openAuth } = useAuthModal();
  const freeOver = useStoreSettings()?.delivery.freeOver;
  return (
    <Wrapper>
      <Container>
        <Grid>
          <Brand>
            <BrandLogo height={72} />
            <Muted>Everything your garden needs — planters, tools, seeds and decor, delivered to your door.</Muted>
            {freeOver !== undefined && <Muted>Free delivery on orders over {formatPrice(freeOver)}.</Muted>}
            <FooterNewsletter />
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
              <li><FooterLink to={PATHS.guides}>Plant care guides</FooterLink></li>
              <li><Muted>Contact us</Muted></li>
              <li><FooterLink to={PATHS.photoCredits}>Photo credits</FooterLink></li>
              <li><FooterLink to={PATHS.privacy}>Privacy policy</FooterLink></li>
              <li><FooterLink to={PATHS.terms}>Terms of service</FooterLink></li>
            </LinkList>
          </div>
        </Grid>
        <Bottom>© {new Date().getFullYear()} EcoTrivia. All rights reserved.</Bottom>
      </Container>
    </Wrapper>
  );
}
