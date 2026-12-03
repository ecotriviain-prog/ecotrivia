import { FREE_SHIPPING_THRESHOLD, formatPrice } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Badge, Button, Container, FormError, Heading, Icon, Loader, PriceTag, QuantityInput, Rating, StatusMessage, Text,
} from '@/components';
import { useCart } from '@/context';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import {
  BadgeSlot, Breadcrumb, BuyRow, Divider, Gallery, Grid, Info, Notice, Perks, Stock, Tags,
} from './ProductDetailsPage.style';

export function ProductDetailsPage() {
  const { slug = '' } = useParams();
  const { data: product, loading, error } = useAsync(() => productsApi.bySlug(slug), [slug]);
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState<{ ok: boolean; text: string }>();

  if (loading) return <Loader />;
  if (error || !product)
    return (
      <StatusMessage
        tone="error"
        title="Product not found"
        action={<Button variant="outlined" onClick={() => navigate(PATHS.shop)}>Back to shop</Button>}
      >
        We couldn't find that product. It may have been removed.
      </StatusMessage>
    );

  const outOfStock = product.stock === 0;
  const stockTone = outOfStock ? 'out' : product.stock < 10 ? 'low' : 'ok';
  const onSale = product.compareAtPrice !== undefined && product.compareAtPrice > product.price;

  const handleAdd = async () => {
    try {
      await addItem(product.id, quantity);
      setNotice({ ok: true, text: `Added ${quantity} to your cart.` });
    } catch (e) {
      setNotice({ ok: false, text: (e as Error).message });
    }
  };

  return (
    <Container>
      <Breadcrumb to={PATHS.shop}><Icon name="chevronLeft" size={16} /> Back to shop</Breadcrumb>
      <Grid>
        <Gallery>
          {product.imageUrl ? <img src={product.imageUrl} alt={product.name} /> : <Icon name="sprout" size={160} strokeWidth={1} />}
          {onSale && <BadgeSlot><Badge $tone="tertiary">Sale</Badge></BadgeSlot>}
        </Gallery>

        <Info>
          <Heading level={1} variant="displaySm">{product.name}</Heading>
          <Rating value={product.rating} count={product.reviewCount} />
          <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} size="lg" />
          <Text variant="bodyLg" tone="secondary">{product.description}</Text>

          <Divider />

          <Stock $tone={stockTone}>
            <Icon name={outOfStock ? 'alert' : 'check'} size={18} />
            {outOfStock ? 'Out of stock' : stockTone === 'low' ? `Only ${product.stock} left` : 'In stock'}
          </Stock>

          <BuyRow>
            <QuantityInput value={quantity} onChange={setQuantity} max={Math.min(product.stock, 20)} disabled={outOfStock} />
            <Button size="lg" startIcon="cart" onClick={handleAdd} disabled={outOfStock}>Add to cart</Button>
          </BuyRow>

          {notice &&
            (notice.ok ? (
              <Notice role="status"><Icon name="check" size={18} /> {notice.text} <Link to={PATHS.cart}>View cart</Link></Notice>
            ) : (
              <FormError role="alert"><Icon name="alert" size={18} /> {notice.text}</FormError>
            ))}

          <Perks>
            <li><Icon name="truck" /> Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}</li>
            <li><Icon name="returns" /> 15-day easy returns</li>
          </Perks>

          {product.tags.length > 0 && (
            <Tags>{product.tags.map((t) => <Badge key={t} $tone="secondary">{t}</Badge>)}</Tags>
          )}
        </Info>
      </Grid>
    </Container>
  );
}
