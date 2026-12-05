import { PRODUCT_BADGE_LABEL, Product } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context';
import { PATHS } from '@/router/paths';
import { Badge } from '../badge';
import { IconButton } from '../icon-button';
import { PriceTag } from '../price-tag';
import { ProductImage } from '../product-image';
import { Rating } from '../rating';
import { BadgeSlot, Body, Card, Category, Footer, HoverPhoto, MainPhoto, Media, Name, Problem } from './ProductCard.style';

/** Grid columns: 2 on phones, 3 on tablets, 4 on computers (see ProductGrid). */
const SIZES = '(max-width: 600px) 50vw, (max-width: 900px) 33vw, 300px';

export function ProductCard({ product, eager }: { product: Product; eager?: boolean }) {
  const { addItem, openCart } = useCart();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string>();
  const href = PATHS.product(product.slug);
  const [main, hover] = product.photos;
  const hasRange = product.maxPrice > product.price;
  // A product with options is chosen on its page; a simple one goes straight into the cart.
  // Corporate gifts are ordered by quote request on their page, never added from a card.
  const quickAdd = !product.bulkOnly && product.variantCount === 1 && !!product.defaultVariantId;
  const goLabel = product.bulkOnly ? 'Get a bulk quote' : 'Choose options';

  const handleAdd = async () => {
    if (!quickAdd) return navigate(href);
    setAdding(true);
    setError(undefined);
    try {
      await addItem(product.defaultVariantId!);
      openCart();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <Card $soldOut={!product.inStock}>
      <Media to={href} tabIndex={-1} aria-hidden>
        <MainPhoto><ProductImage photo={main} sizes={SIZES} alt="" eager={eager} /></MainPhoto>
        {hover && <HoverPhoto><ProductImage photo={hover} sizes={SIZES} alt="" /></HoverPhoto>}
        <BadgeSlot>
          {!product.inStock && <Badge $tone="neutral">Sold out</Badge>}
          {product.inStock && product.badge && <Badge $tone="primary">{PRODUCT_BADGE_LABEL[product.badge]}</Badge>}
          {product.inStock && product.discountPercent > 0 && (
            <Badge $tone="tertiary">{hasRange ? 'Up to ' : ''}{product.discountPercent}% off</Badge>
          )}
        </BadgeSlot>
      </Media>
      <Body>
        <Category>{product.categoryName}</Category>
        <Name to={href}>{product.name}</Name>
        {product.rating && <Rating value={product.rating.average} count={product.rating.count} />}
        <Footer>
          <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} from={hasRange} />
          <IconButton
            icon={quickAdd ? 'cart' : 'arrowRight'}
            variant="primary"
            aria-label={quickAdd ? `Add ${product.name} to cart` : `${goLabel} for ${product.name}`}
            title={quickAdd ? 'Add to cart' : goLabel}
            onClick={handleAdd}
            disabled={!product.inStock || adding}
          />
        </Footer>
        {error && <Problem role="alert">{error}</Problem>}
      </Body>
    </Card>
  );
}
