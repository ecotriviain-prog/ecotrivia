import { Product } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton, PriceTag, ProductImage, Rating } from '@/components';
import { useCart } from '@/context';
import { PATHS } from '@/router/paths';
import { Actions, Close, Details, Info, Panel, Photo } from './ProductPanel.style';

interface Props {
  product: Product;
  onClose: () => void;
  /** Stand beside the glass product list instead of on top of it (wide screens). */
  beside?: boolean;
}

/** The product picked off a shelf: photo, name, price and Add to cart, without leaving the store. */
export function ProductPanel({ product, onClose, beside }: Props) {
  const { addItem, openCart } = useCart();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const href = PATHS.product(product.slug);
  // Same rule as the shop's cards: one-option products go straight in; others are chosen on their page.
  const quickAdd = product.inStock && !product.bulkOnly && product.variantCount === 1 && !!product.defaultVariantId;

  useEffect(() => setAdded(false), [product.id]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const add = () => {
    if (!quickAdd) return navigate(href);
    setAdded(true);
    openCart();
    void addItem(product.defaultVariantId!, 1, {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      unitPrice: product.price,
      compareAtPrice: product.compareAtPrice,
      imageUrl: product.photos[0]?.variants[0]?.url,
    }).catch(() => setAdded(false));
  };

  return (
    <Panel aria-label={product.name} $beside={beside}>
      <Close><IconButton icon="close" aria-label="Put it back" onClick={onClose} /></Close>
      <Photo><ProductImage photo={product.photos[0]} sizes="(max-width: 600px) 112px, 330px" alt={product.name} /></Photo>
      <Info>
        <h2>{product.name}</h2>
        {product.tagline && <p>{product.tagline}</p>}
        {product.rating && <Rating value={product.rating.average} count={product.rating.count} />}
        <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} from={product.maxPrice > product.price} />
      </Info>
      <Actions>
        <Button startIcon={quickAdd ? (added ? 'check' : 'cart') : 'arrowRight'} onClick={add} disabled={!product.inStock}>
          {!product.inStock ? 'Sold out' : quickAdd ? (added ? 'Added' : 'Add to cart') : product.bulkOnly ? 'Get a quote' : 'Choose options'}
        </Button>
        <Details to={href}>View details</Details>
      </Actions>
    </Panel>
  );
}
