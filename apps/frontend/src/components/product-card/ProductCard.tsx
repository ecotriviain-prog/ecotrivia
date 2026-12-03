import type { Product } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { useCart } from '@/context';
import { PATHS } from '@/router/paths';
import { Badge } from '../badge';
import { Icon } from '../icon';
import { IconButton } from '../icon-button';
import { PriceTag } from '../price-tag';
import { Rating } from '../rating';
import { BadgeSlot, Body, Card, Footer, Media, Name } from './ProductCard.style';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const outOfStock = product.stock === 0;
  const onSale = product.compareAtPrice !== undefined && product.compareAtPrice > product.price;

  const handleAdd = async () => {
    setAdding(true);
    try {
      await addItem(product.id);
    } finally {
      setAdding(false);
    }
  };

  return (
    <Card>
      <Media to={PATHS.product(product.slug)} aria-label={product.name}>
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} loading="lazy" />
        ) : (
          <Icon name="sprout" size={72} strokeWidth={1.2} />
        )}
        {(outOfStock || onSale) && (
          <BadgeSlot>
            {outOfStock ? <Badge $tone="neutral">Sold out</Badge> : <Badge $tone="tertiary">Sale</Badge>}
          </BadgeSlot>
        )}
      </Media>
      <Body>
        <Name to={PATHS.product(product.slug)}>{product.name}</Name>
        <Rating value={product.rating} count={product.reviewCount} />
        <Footer>
          <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} />
          <IconButton
            icon="cart"
            variant="primary"
            aria-label={`Add ${product.name} to cart`}
            onClick={handleAdd}
            disabled={outOfStock || adding}
          />
        </Footer>
      </Body>
    </Card>
  );
}
