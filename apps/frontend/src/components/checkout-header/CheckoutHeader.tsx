import { PATHS } from '@/router/paths';
import { BRAND_NAME, BrandLogo } from '../brand-logo';
import { Icon } from '../icon';
import { BackLink, Bar, Logo, Row, Secure } from './CheckoutHeader.style';

/**
 * Checkout's own plain header: no menu, search or announcements to pull shoppers away.
 * Back to cart on the left, the logo in the middle, a secure-checkout note on the right.
 */
export function CheckoutHeader() {
  return (
    <Bar>
      <Row>
        <BackLink to={PATHS.cart}>
          <Icon name="arrowLeft" size={20} />
          <span>Back to cart</span>
        </BackLink>
        <Logo to={PATHS.home} aria-label={`${BRAND_NAME} home`}>
          <BrandLogo height={48} />
        </Logo>
        <Secure>
          <Icon name="lock" size={16} />
          <span>Secure checkout</span>
        </Secure>
      </Row>
    </Bar>
  );
}
