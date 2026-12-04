import { Companion, formatPrice, ProductDetail, ProductVariant } from '@ecotrivia/shared-utility';
import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, FormError, Icon, PriceTag, ProductImage } from '@/components';
import { useCart } from '@/context';
import { PATHS } from '@/router/paths';
import { Box, Check, Equals, Item, Items, Notice, Pic, Plus, Row, Summary, Title, Total } from './BoughtTogether.style';

interface Props {
  product: ProductDetail;
  /** The option chosen above: "This item" follows it. */
  variant?: ProductVariant;
  companions: Companion[];
}

interface Line {
  key: string;
  variantId: string;
  name: string;
  slug?: string;
  photo: ProductDetail['photos'][number] | undefined;
  option?: string;
  price: number;
  compareAtPrice?: number;
  inStock: boolean;
  self?: boolean;
}

/**
 * "Frequently bought together": this product plus the companions the admin picked, each with a tick box.
 * The total is the plain sum of their prices; the struck-out amount uses only their real sale prices.
 */
export function BoughtTogether({ product, variant, companions }: Props) {
  const { addItem } = useCart();
  const [unticked, setUnticked] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string }>();

  if (!companions.length) return null;

  const lines: Line[] = [
    {
      key: 'self',
      variantId: variant?.id ?? '',
      name: product.name,
      photo: product.photos[0],
      option: product.variants.length > 1 ? variant?.name : undefined,
      price: variant?.price ?? product.price,
      compareAtPrice: variant?.compareAtPrice,
      inStock: !!variant && variant.stock > 0,
      self: true,
    },
    ...companions.map((c) => ({
      key: c.product.id,
      variantId: c.variantId,
      name: c.product.name,
      slug: c.product.slug,
      photo: c.product.photos[0],
      option: c.variantName,
      price: c.price,
      compareAtPrice: c.compareAtPrice,
      inStock: c.inStock,
    })),
  ];
  const chosen = lines.filter((l) => l.inStock && !unticked.has(l.key));
  const total = chosen.reduce((n, l) => n + l.price, 0);
  // Only real sale prices count: never an invented "bundle" discount.
  const was = chosen.reduce((n, l) => n + (l.compareAtPrice && l.compareAtPrice > l.price ? l.compareAtPrice : l.price), 0);
  const savePct = was > total ? Math.floor(((was - total) * 100) / was) : 0;

  const toggle = (key: string) => {
    setNotice(undefined);
    setUnticked((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const addAll = async () => {
    setAdding(true);
    setNotice(undefined);
    let added = 0;
    try {
      for (const l of chosen) {
        await addItem(l.variantId, 1);
        added++;
      }
      setNotice({ ok: true, text: `Added ${added} ${added === 1 ? 'item' : 'items'} to your cart.` });
    } catch (e) {
      const why = (e as Error).message;
      setNotice({ ok: false, text: added ? `Added ${added}, then stopped: ${why}` : why });
    } finally {
      setAdding(false);
    }
  };

  return (
    <Box aria-labelledby="together-title">
      <Title id="together-title">Frequently bought together</Title>
      <Row>
        <Items>
          {lines.map((l, i) => {
            const on = l.inStock && !unticked.has(l.key);
            const name = l.self ? <><em>This item:</em> {l.name}</> : l.name;
            return (
              <Fragment key={l.key}>
                {i > 0 && <Plus aria-hidden>+</Plus>}
                <Item $off={!on}>
                  <Check>
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={!l.inStock || adding}
                      onChange={() => toggle(l.key)}
                      aria-label={`${l.self ? 'This item, ' : ''}${l.name}${l.option ? `, ${l.option}` : ''}${l.inStock ? '' : ', out of stock'}`}
                    />
                  </Check>
                  <Pic>
                    {l.slug ? (
                      <Link to={PATHS.product(l.slug)} tabIndex={-1} aria-hidden><ProductImage photo={l.photo} sizes="120px" alt="" /></Link>
                    ) : (
                      <ProductImage photo={l.photo} sizes="120px" alt="" />
                    )}
                  </Pic>
                  <div>
                    <strong>{l.slug ? <Link to={PATHS.product(l.slug)}>{name}</Link> : name}</strong>
                    {l.option && <small>{l.option}</small>}
                    <PriceTag price={l.price} compareAtPrice={l.compareAtPrice} />
                    {!l.inStock && <small data-out>Out of stock</small>}
                  </div>
                </Item>
              </Fragment>
            );
          })}
        </Items>
        <Equals aria-hidden>=</Equals>

        <Summary>
          <p>Total for {chosen.length} {chosen.length === 1 ? 'item' : 'items'}</p>
          <Total aria-live="polite">
            <strong>{formatPrice(total)}</strong>
            {savePct > 0 && (
              <>
                <s aria-label={`was ${formatPrice(was)}`}>{formatPrice(was)}</s>
                <span>{savePct}% off</span>
              </>
            )}
          </Total>
          <Button startIcon="cart" onClick={addAll} disabled={!chosen.length || adding}>
            {adding ? 'Adding…' : chosen.length > 1 ? `Add ${chosen.length} to cart` : 'Add to cart'}
          </Button>
          {notice &&
            (notice.ok ? (
              <Notice role="status"><Icon name="check" size={18} /> {notice.text} <Link to={PATHS.cart}>View cart</Link></Notice>
            ) : (
              <FormError role="alert">{notice.text}</FormError>
            ))}
        </Summary>
      </Row>
    </Box>
  );
}
