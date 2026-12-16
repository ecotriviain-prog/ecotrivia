import type { Product } from '@ecotrivia/shared-utility';
import { Icon, ProductCard } from '@/components';
import { useWishlist } from '@/context';
import { Item, Remove } from './WishItem.style';

/** A saved product: the shop's own card (Add to cart, heart) with a plain "Remove" under it. */
export function WishItem({ product }: { product: Product }) {
  const { toggle } = useWishlist();
  return (
    <Item>
      <ProductCard product={product} />
      <Remove type="button" onClick={() => toggle(product)} aria-label={`Remove ${product.name} from your wishlist`}>
        <Icon name="trash" size={16} /> Remove
      </Remove>
    </Item>
  );
}
