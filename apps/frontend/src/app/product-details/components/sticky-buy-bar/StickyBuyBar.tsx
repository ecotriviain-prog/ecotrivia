import { pickVariant, ProductDetail, ProductVariant } from '@ecotrivia/shared-utility';
import { Button, PriceTag, ProductImage } from '@/components';
import { Bar, Choices, Inner, Name, Summary } from './StickyBuyBar.style';

interface Props {
  product: ProductDetail;
  variant?: ProductVariant;
  /** Slid up into view (the main Add button has scrolled away). */
  shown: boolean;
  onChoose: (variantId: string) => void;
  onAdd: () => void;
  adding: boolean;
  outOfStock: boolean;
}

/**
 * Bar along the bottom once the main Add to cart button scrolls out of view: photo, name, price,
 * a dropdown per option (larger screens) and Add to cart. Hidden from screen readers while away.
 */
export function StickyBuyBar({ product, variant, shown, onChoose, onAdd, adding, outOfStock }: Props) {
  const current = variant?.options ?? [];
  const hasOptions = product.options.length > 0 && product.variants.length > 1;

  return (
    <Bar $shown={shown} aria-hidden={!shown} {...(!shown && { inert: true })} aria-label="Quick add to cart">
      <Inner>
        <Summary>
          <ProductImage photo={variant?.photoIndex !== undefined ? product.photos[variant.photoIndex] : product.photos[0]} sizes="56px" alt="" />
          <div>
            <Name>{product.name}</Name>
            {variant && <PriceTag price={variant.price} compareAtPrice={variant.compareAtPrice} />}
          </div>
        </Summary>
        {hasOptions && (
          <Choices>
            {product.options.map((o, i) => (
              <select
                key={o.name}
                value={current[i]}
                aria-label={o.name}
                onChange={(e) => {
                  const target = pickVariant(product.variants, current, i, e.target.value);
                  if (target) onChoose(target.id);
                }}
              >
                {o.values.map((ov) => <option key={ov.name} value={ov.name}>{ov.name}</option>)}
              </select>
            ))}
          </Choices>
        )}
        <Button onClick={onAdd} disabled={outOfStock || adding} startIcon="cart">
          {outOfStock ? 'Sold out' : adding ? 'Adding…' : 'Add to cart'}
        </Button>
      </Inner>
    </Bar>
  );
}
