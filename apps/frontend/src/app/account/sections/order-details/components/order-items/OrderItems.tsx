import { formatPrice, type Order } from '@ecotrivia/shared-utility';
import { Link } from 'react-router-dom';
import { Icon } from '@/components';
import { PATHS } from '@/router/paths';
import { Box, Info, Line, List, Photo, Price } from './OrderItems.style';

/** "Items in Your Order (n)": photo, name and option, quantity, and the line's price; each links to the product. */
export function OrderItems({ order }: { order: Order }) {
  return (
    <Box aria-labelledby="order-items-title">
      <h3 id="order-items-title">Items in Your Order ({order.items.length})</h3>
      <List>
        {order.items.map((i) => (
          <Line key={`${i.variantId}-${i.name}`}>
            <Photo to={PATHS.product(i.slug)} tabIndex={-1} aria-hidden>
              {i.imageUrl ? <img src={i.imageUrl} alt="" width={96} height={96} loading="lazy" /> : <Icon name="sprout" size={30} strokeWidth={1.3} />}
            </Photo>
            <Info>
              <Link to={PATHS.product(i.slug)}>{i.name}</Link>
              {i.variantName && <span>{i.variantName}</span>}
              <span>Qty: {i.quantity}{i.quantity > 1 && ` × ${formatPrice(i.unitPrice)}`}</span>
            </Info>
            <Price>{formatPrice(i.unitPrice * i.quantity)}</Price>
          </Line>
        ))}
      </List>
    </Box>
  );
}
