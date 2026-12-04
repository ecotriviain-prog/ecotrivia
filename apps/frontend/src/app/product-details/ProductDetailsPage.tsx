import {
  FREE_SHIPPING_THRESHOLD, MAX_CART_ITEM_QUANTITY, PRODUCT_BADGE_LABEL, Product, ProductDetail, formatPrice,
} from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Badge, Button, Container, FormError, Heading, Icon, Loader, PriceTag, ProductCard, ProductGrid, QuantityInput, SectionHeading,
  StatusMessage,
} from '@/components';
import { useCart } from '@/context';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import { Gallery } from './components/gallery';
import { VariantPicker } from './components/variant-picker';
import {
  About, Badges, BuyRow, Crumbs, Divider, Grid, Highlights, Info, Notice, Perks, Related, Stock,
} from './ProductDetailsPage.style';

const RELATED_SHOWN = 4;

/** First option that can be bought, else the first one. */
const firstChoice = (p: ProductDetail) => (p.variants.find((v) => v.stock > 0) ?? p.variants[0])?.id ?? '';

export function ProductDetailsPage() {
  const { slug = '' } = useParams();
  const { data: product, loading, error } = useAsync(() => productsApi.bySlug(slug), [slug]);
  const { data: related } = useAsync(() => productsApi.related(slug).catch(() => []), [slug]);

  if (loading) return <Loader />;
  if (error || !product) return <NotFound />;
  return <ProductView key={product.id} product={product} related={related ?? []} />;
}

function NotFound() {
  const navigate = useNavigate();
  return (
    <StatusMessage
      tone="error"
      title="Product not found"
      action={<Button variant="outlined" onClick={() => navigate(PATHS.shop)}>Back to shop</Button>}
    >
      We couldn't find that product. It may have been removed.
    </StatusMessage>
  );
}

function ProductView({ product, related }: { product: ProductDetail; related: Product[] }) {
  const { addItem } = useCart();
  const [variantId, setVariantId] = useState(() => firstChoice(product));
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string }>();

  useEffect(() => {
    document.title = `${product.name} | EcoTrivia`;
    return () => { document.title = 'EcoTrivia'; };
  }, [product.name]);

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const stock = variant?.stock ?? 0;
  const outOfStock = stock === 0;
  const max = Math.max(1, Math.min(stock, MAX_CART_ITEM_QUANTITY));
  const hasOptions = product.variants.length > 1;
  const paragraphs = product.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  const choose = (id: string) => {
    setVariantId(id);
    setNotice(undefined);
    const next = product.variants.find((v) => v.id === id);
    if (next) setQuantity((q) => Math.max(1, Math.min(q, next.stock, MAX_CART_ITEM_QUANTITY)));
  };

  const handleAdd = async () => {
    if (!variant) return;
    setAdding(true);
    try {
      await addItem(variant.id, quantity);
      setNotice({ ok: true, text: `Added ${quantity} to your cart.` });
    } catch (e) {
      setNotice({ ok: false, text: (e as Error).message });
    } finally {
      setAdding(false);
    }
  };

  return (
    <Container>
      <Crumbs aria-label="Breadcrumb">
        <ol>
          <li><Link to={PATHS.home}>Home</Link></li>
          {product.breadcrumbs.map((c) => (
            <li key={c.slug}><Link to={PATHS.category(c.slug)}>{c.name}</Link></li>
          ))}
          <li aria-current="page">{product.name}</li>
        </ol>
      </Crumbs>

      <Grid>
        <Gallery photos={product.photos} name={product.name} />

        <Info>
          <Heading level={1} variant="displaySm">{product.name}</Heading>
          {(product.badge || (variant?.compareAtPrice ?? 0) > (variant?.price ?? 0)) && (
            <Badges>
              {product.badge && <Badge $tone="primary">{PRODUCT_BADGE_LABEL[product.badge]}</Badge>}
              {variant?.compareAtPrice && variant.compareAtPrice > variant.price && <Badge $tone="tertiary">Sale</Badge>}
            </Badges>
          )}
          {variant && <PriceTag price={variant.price} compareAtPrice={variant.compareAtPrice} size="lg" />}

          {product.highlights.length > 0 && (
            <Highlights>
              {product.highlights.map((h) => (
                <div key={h.label + h.value}>
                  <dt>{h.label}</dt>
                  <dd>{h.value}</dd>
                </div>
              ))}
            </Highlights>
          )}

          <Divider />

          {hasOptions && (
            <VariantPicker label={product.optionLabel} variants={product.variants} value={variant?.id ?? ''} onChange={choose} />
          )}

          <Stock $tone={outOfStock ? 'out' : stock <= 5 ? 'low' : 'ok'} aria-live="polite">
            <Icon name={outOfStock ? 'alert' : 'check'} size={18} />
            {outOfStock ? (hasOptions ? 'This option is out of stock' : 'Out of stock') : stock <= 5 ? `Only ${stock} left` : 'In stock'}
          </Stock>

          <BuyRow>
            <QuantityInput value={quantity} onChange={setQuantity} max={max} disabled={outOfStock} />
            <Button size="lg" startIcon="cart" onClick={handleAdd} disabled={outOfStock || adding}>
              {adding ? 'Adding…' : 'Add to cart'}
            </Button>
          </BuyRow>

          {notice &&
            (notice.ok ? (
              <Notice role="status"><Icon name="check" size={18} /> {notice.text} <Link to={PATHS.cart}>View cart</Link></Notice>
            ) : (
              <FormError role="alert"><Icon name="alert" size={18} /> {notice.text}</FormError>
            ))}

          <Perks>
            <li><Icon name="truck" /> Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}</li>
          </Perks>
        </Info>
      </Grid>

      {paragraphs.length > 0 && (
        <About aria-labelledby="about-title">
          <Heading level={2} variant="headlineSm" id="about-title">About this product</Heading>
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </About>
      )}

      {related.length > 0 && (
        <Related aria-labelledby="related-title">
          <SectionHeading eyebrow={product.categoryName} title="You may also like" titleId="related-title" />
          <ProductGrid>
            {related.slice(0, RELATED_SHOWN).map((p) => <ProductCard key={p.id} product={p} />)}
          </ProductGrid>
        </Related>
      )}
    </Container>
  );
}
