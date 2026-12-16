import { useWishlist } from '@/context';
import { Icon } from '../icon';
import { Heart } from './WishlistHeart.style';

interface Props {
  product: { id: string; name: string };
  /** "card": a round button on a product photo; "page": a larger outlined button beside Add to cart. */
  look?: 'card' | 'page';
  className?: string;
}

/** Saves a product to the wishlist, or removes it. Filled red when saved; a guest is asked to sign up first. */
export function WishlistHeart({ product, look = 'card', className }: Props) {
  const { has, toggle } = useWishlist();
  const saved = has(product.id);
  return (
    <Heart
      type="button"
      className={className}
      $look={look}
      $saved={saved}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.name} from your wishlist` : `Save ${product.name} to your wishlist`}
      title={saved ? 'Saved to your wishlist' : 'Save to wishlist'}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(product);
      }}
    >
      <Icon name="heart" size={look === 'page' ? 22 : 18} filled={saved} strokeWidth={2} />
    </Heart>
  );
}
