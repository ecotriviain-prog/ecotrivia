import { formatPrice, MAX_CART_ITEM_QUANTITY, PRODUCT_BADGE_LABEL, Product } from '@ecotrivia/shared-utility';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart, useQuickAdd } from '@/context';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { PATHS } from '@/router/paths';
import { flyToCart } from '@/utils/flyToCart';
import { Badge } from '../badge';
import { Icon } from '../icon';
import { ProductImage } from '../product-image';
import { QuantityInput } from '../quantity-input';
import { WishlistHeart } from '../wishlist-heart';
import {
  Action, Body, Card, Corner, Footer, Hidden, HoverPhoto, MainPhoto, Media, Name, PhotoBox, Price, RatingChip, SaveHeart, Stepper, Tagline,
} from './ProductCard.style';

/** Grid columns: 2 on phones, 3 on tablets, 4 on computers (see ProductGrid). */
// The server preloads this image with the same srcset/sizes (apps/backend/src/app/features/seo, SIZES): change both together.
const SIZES = '(max-width: 600px) 50vw, (max-width: 900px) 33vw, 300px';

/**
 * A product tile laid out like the reference store's: photo with badge, % off and rating chip;
 * serif name, tagline, price and an "Add to cart" / "View product" pill (an icon on narrow cards).
 */
export function ProductCard({ product, eager }: { product: Product; eager?: boolean }) {
  const { cart, addItem, updateItem, removeItem, openCart, drawerOpen } = useCart();
  const quick = useQuickAdd();
  const phone = useMediaQuery('(max-width: 600px)');
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const photoRef = useRef<HTMLAnchorElement>(null);
  const href = PATHS.product(product.slug);
  const [main, hover] = product.photos;
  const hasRange = product.maxPrice > product.price;
  // A product with options is chosen on its page; a simple one goes straight into the cart.
  // Corporate gifts are ordered by quote request on their page; sold-out ones can still be viewed.
  const quickAdd = product.inStock && !product.bulkOnly && product.variantCount === 1 && !!product.defaultVariantId;
  const label = quickAdd ? 'Add to cart' : product.bulkOnly ? 'Get a quote' : 'View product';
  const onSale = product.compareAtPrice !== undefined && product.compareAtPrice > product.price;
  // Phones (not inside the cart drawer): options are picked in a sheet, and nothing opens on adding:
  // the photo flies into the cart banner, and the button becomes − 1 + for that item.
  const sheetMode = phone && !!quick && !drawerOpen;
  const canSheet = sheetMode && product.inStock && !product.bulkOnly && product.variantCount > 1;
  const line = sheetMode && quickAdd ? cart?.items.find((i) => i.variantId === product.defaultVariantId) : undefined;
  const preview = () => ({
    productId: product.id,
    slug: product.slug,
    name: product.name,
    unitPrice: product.price,
    compareAtPrice: product.compareAtPrice,
    imageUrl: main?.variants[0]?.url,
  });

  // The drawer opens at once with the item in it; the server confirms behind (a refusal shows in the drawer).
  const handleClick = async () => {
    if (canSheet) return quick!.openQuickAdd(product);
    if (!quickAdd) return navigate(href);
    if (sheetMode) {
      const from = photoRef.current?.getBoundingClientRect();
      addItem(product.defaultVariantId!, 1, preview()).catch(openCart);
      if (from) void flyToCart(from, main?.variants[0]?.url);
      return;
    }
    setAdding(true);
    openCart();
    try {
      await addItem(product.defaultVariantId!, 1, preview());
    } catch {
      // Shown in the cart drawer.
    } finally {
      setAdding(false);
    }
  };

  return (
    <Card $soldOut={!product.inStock}>
      <PhotoBox>
        <Media ref={photoRef} to={href} tabIndex={-1} aria-hidden>
          <MainPhoto><ProductImage photo={main} sizes={SIZES} alt="" eager={eager} /></MainPhoto>
          {hover && <HoverPhoto><ProductImage photo={hover} sizes={SIZES} alt="" /></HoverPhoto>}
          <Corner $side="left" $alone={!(product.inStock && product.discountPercent > 0)}>
            {!product.inStock ? <Badge $tone="neutral">Sold out</Badge>
              : product.badge && <Badge $tone="secondary">{PRODUCT_BADGE_LABEL[product.badge]}</Badge>}
          </Corner>
          {product.inStock && product.discountPercent > 0 && (
            <Corner $side="right"><Badge $tone="tertiary">{hasRange && <span data-upto>Up to </span>}{product.discountPercent}%<span data-off> off</span></Badge></Corner>
          )}
          {product.rating && (
            <RatingChip>
              {product.rating.average.toFixed(1)} <Icon name="star" size={12} filled strokeWidth={1.2} /> <small>| {product.rating.count}</small>
            </RatingChip>
          )}
        </Media>
        <SaveHeart product={product} />
      </PhotoBox>
      <Body>
        <Name to={href}>{product.name}</Name>
        {product.tagline && <Tagline>{product.tagline}</Tagline>}
        {product.rating && (
          <Hidden>Rated {product.rating.average.toFixed(1)} out of 5 from {product.rating.count} reviews</Hidden>
        )}
        <Footer $wrap={!!line}>
          <Price>
            {hasRange && <small>from</small>}
            <strong>{formatPrice(product.price)}</strong>
            {onSale && <s aria-label={`was ${formatPrice(product.compareAtPrice!)}`}>{formatPrice(product.compareAtPrice!)}</s>}
          </Price>
          {line ? (
            <Stepper>
              <QuantityInput
                value={line.quantity}
                onChange={(q) => (q > line.quantity ? addItem(line.variantId, 1) : updateItem(line.variantId, q)).catch(openCart)}
                onRemove={() => removeItem(line.variantId).catch(openCart)}
                max={Math.min(line.stock ?? MAX_CART_ITEM_QUANTITY, MAX_CART_ITEM_QUANTITY)}
                compact
                itemName={product.name}
              />
            </Stepper>
          ) : (
            <Action
              type="button"
              onClick={handleClick}
              disabled={adding}
              aria-label={`${canSheet ? 'Choose options' : label}: ${product.name}`}
              title={canSheet ? 'Choose options' : label}
            >
              <span>{adding ? 'Added' : label}</span>
              <Icon name={adding ? 'check' : quickAdd || canSheet ? 'bag' : 'arrowRight'} size={18} />
            </Action>
          )}
        </Footer>
      </Body>
    </Card>
  );
}
