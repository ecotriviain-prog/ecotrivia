import type { CartItem } from '@ecotrivia/shared-utility';
import { formatPrice, MAX_CART_ITEM_QUANTITY } from '@ecotrivia/shared-utility';
import { Icon, QuantityInput } from '@/components';
import { PATHS } from '@/router/paths';
import { Bin, Controls, Details, Line, Name, Option, Product, Short, Thumb, TotalCell, UnitPrice } from './CartLine.style';

interface Props {
  item: CartItem;
  busy?: boolean;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

/** A cart table row. Price, stepper and bin show in their columns on wide screens and under the name on narrow ones. */
export function CartLine({ item, busy, onQuantityChange, onRemove }: Props) {
  const href = PATHS.product(item.slug);
  const max = Math.max(1, Math.min(item.stock ?? MAX_CART_ITEM_QUANTITY, MAX_CART_ITEM_QUANTITY));
  const price = (inline?: boolean) => (
    <UnitPrice $inline={inline}>
      {formatPrice(item.unitPrice)}
      {item.compareAtPrice && item.compareAtPrice > item.unitPrice && <s>{formatPrice(item.compareAtPrice)}</s>}
    </UnitPrice>
  );
  const controls = (inline?: boolean) => (
    <Controls $inline={inline}>
      <QuantityInput compact={inline} itemName={item.name} value={item.quantity} max={max} disabled={busy} onChange={onQuantityChange} />
      {inline && <Bin $inline type="button" aria-label={`Remove ${item.name}`} title="Remove" disabled={busy} onClick={onRemove}><Icon name="trash" size={18} /></Bin>}
    </Controls>
  );

  return (
    <Line $busy={busy} aria-busy={busy}>
      <Product>
        <Thumb to={href} tabIndex={-1} aria-hidden>
          {item.imageUrl ? <img src={item.imageUrl} alt="" width={80} height={80} /> : <Icon name="sprout" size={32} strokeWidth={1.2} />}
        </Thumb>
        <Details>
          <Name to={href}>{item.name}</Name>
          {item.variantName && <Option>{item.variantName}</Option>}
          {price(true)}
          {controls(true)}
          {item.stock !== undefined && item.stock < item.quantity && (
            <Short role="alert">{item.stock === 0 ? 'Out of stock now: remove it to check out' : `Only ${item.stock} left: lower the quantity`}</Short>
          )}
        </Details>
      </Product>
      {price()}
      {controls()}
      <TotalCell>
        <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
        <Bin type="button" aria-label={`Remove ${item.name}`} title="Remove" disabled={busy} onClick={onRemove}><Icon name="trash" size={18} /></Bin>
      </TotalCell>
    </Line>
  );
}
