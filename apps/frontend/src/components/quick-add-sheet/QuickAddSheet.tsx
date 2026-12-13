import { formatPrice, MAX_CART_ITEM_QUANTITY, Product, ProductDetail, ProductVariant } from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { VariantPicker } from '@/app/product-details/components/variant-picker';
import { useCart, useQuickAdd } from '@/context';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import { flyToCart } from '@/utils/flyToCart';
import { BottomSheet } from '../bottom-sheet';
import { Icon } from '../icon';
import { ProductImage } from '../product-image';
import { QuantityInput } from '../quantity-input';
import {
  Confirm, Details, Form, Header, InCart, Line, LineInfo, LinePrice, Message, Thumb, Title,
} from './QuickAddSheet.style';

/** Product pages already fetched this visit: reopening a sheet is instant. */
const details = new Map<string, ProductDetail>();

/** A product with one variant needs no fetch: its card already has everything. */
function singleVariant(p: Product): ProductVariant | undefined {
  if (p.variantCount !== 1 || !p.defaultVariantId) return undefined;
  return { id: p.defaultVariantId, name: '', options: [], price: p.price, compareAtPrice: p.compareAtPrice, stock: MAX_CART_ITEM_QUANTITY };
}

/** The card's default when it can be bought, else the first one in stock. */
function firstChoice(detail: ProductDetail, preferred?: string): ProductVariant | undefined {
  const v = detail.variants;
  return v.find((x) => x.id === preferred && x.stock > 0) ?? v.find((x) => x.stock > 0) ?? v[0];
}

/**
 * Phones: a sheet to pick options and a quantity, with "Item total … Confirm" pinned at the bottom.
 * Confirm adds to the cart without opening the drawer: the photo flies into the cart banner instead.
 */
export function QuickAddSheet() {
  const quick = useQuickAdd();
  const { cart, addItem, openCart } = useCart();
  const formId = useId();
  const thumbRef = useRef<HTMLSpanElement>(null);
  const open = !!quick?.product;
  // Kept while the sheet slides away, so it doesn't empty mid-animation.
  const [product, setProduct] = useState<Product | null>(null);
  const [detail, setDetail] = useState<ProductDetail>();
  const [failed, setFailed] = useState(false);
  const [variantId, setVariantId] = useState<string>();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const p = quick?.product;
    if (!p) return;
    setProduct(p);
    setQuantity(1);
    setFailed(false);
    const single = singleVariant(p);
    if (single) { setDetail(undefined); setVariantId(single.id); return; }
    const cached = details.get(p.slug);
    setDetail(cached);
    setVariantId(cached ? firstChoice(cached, p.defaultVariantId)?.id : undefined);
    if (cached) return;
    let live = true;
    productsApi.bySlug(p.slug).then(
      (d) => {
        details.set(p.slug, d);
        if (!live) return;
        setDetail(d);
        setVariantId(firstChoice(d, p.defaultVariantId)?.id);
      },
      () => live && setFailed(true),
    );
    return () => { live = false; };
  }, [quick?.product]);

  if (!quick || !product) return null;
  const close = quick.closeQuickAdd;

  const variants = detail?.variants ?? [singleVariant(product)].filter((v): v is ProductVariant => !!v);
  const variant = variants.find((v) => v.id === variantId);
  const photos = detail?.photos ?? product.photos;
  const photo = photos[variant?.photoIndex ?? 0] ?? photos[0];
  const inCart = cart?.items.find((i) => i.variantId === variant?.id)?.quantity ?? 0;
  const max = variant ? Math.min(variant.stock, MAX_CART_ITEM_QUANTITY) - inCart : 0;
  const canAdd = !!variant && max > 0;
  const onSale = variant?.compareAtPrice !== undefined && variant.compareAtPrice > variant.price;
  const off = onSale ? Math.round((1 - variant!.price / variant!.compareAtPrice!) * 100) : 0;
  const hasOptions = !!detail && detail.options.length > 0;

  const choose = (id: string) => {
    setVariantId(id);
    const next = variants.find((v) => v.id === id);
    const room = next ? Math.min(next.stock, MAX_CART_ITEM_QUANTITY) - (cart?.items.find((i) => i.variantId === id)?.quantity ?? 0) : 1;
    setQuantity((q) => Math.max(1, Math.min(q, room)));
  };

  const confirm = (e: FormEvent) => {
    e.preventDefault();
    if (!variant || !canAdd) return;
    const from = thumbRef.current?.getBoundingClientRect();
    const imageUrl = photo?.variants[0]?.url;
    close();
    // The line shows in the banner at once; a refusal opens the drawer, which says why.
    addItem(variant.id, quantity, {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantName: hasOptions ? variant.name : undefined,
      unitPrice: variant.price,
      compareAtPrice: variant.compareAtPrice,
      stock: detail ? variant.stock : undefined,
      imageUrl,
    }).catch(openCart);
    if (from) void flyToCart(from, imageUrl);
  };

  const header = (
    <Header>
      <Title>{product.name}</Title>
      <Details to={PATHS.product(product.slug)} onClick={close}>
        View product details <Icon name="chevronRight" size={14} />
      </Details>
    </Header>
  );

  const footer = (
    <Confirm type="submit" form={formId} disabled={!canAdd}>
      <span>
        <small>Item total</small>
        <strong>{variant ? formatPrice(variant.price * quantity) : '—'}</strong>
      </span>
      <span>{canAdd || !variant ? 'Confirm' : variant.stock === 0 ? 'Sold out' : 'Most allowed in cart'}<Icon name="chevronRight" size={18} /></span>
    </Confirm>
  );

  return (
    <BottomSheet open={open} onClose={close} title={product.name} header={header} footer={footer}>
      {/* A form of its own, so its option radios never join a product page's groups of the same name. */}
      <Form id={formId} onSubmit={confirm}>
        {failed ? (
          <Message>
            Options couldn't load. <Link to={PATHS.product(product.slug)} onClick={close}>Open the product page</Link>
          </Message>
        ) : !variant ? (
          <Message aria-live="polite">Loading options…</Message>
        ) : (
          <>
            {hasOptions && <VariantPicker options={detail!.options} variants={detail!.variants} value={variant.id} onChange={choose} />}
            <Line>
              <Thumb ref={thumbRef}><ProductImage photo={photo} sizes="72px" alt="" /></Thumb>
              <LineInfo>
                {hasOptions && <span>{variant.name}</span>}
                <LinePrice>
                  <strong>{formatPrice(variant.price)}</strong>
                  {onSale && <s aria-label={`was ${formatPrice(variant.compareAtPrice!)}`}>{formatPrice(variant.compareAtPrice!)}</s>}
                  {off > 0 && <em>{off}% OFF</em>}
                </LinePrice>
                {inCart > 0 && <InCart>{inCart} already in your cart</InCart>}
              </LineInfo>
              <QuantityInput
                value={quantity}
                onChange={setQuantity}
                max={Math.max(1, max)}
                disabled={!canAdd}
                compact
                itemName={product.name}
              />
            </Line>
          </>
        )}
      </Form>
    </BottomSheet>
  );
}
