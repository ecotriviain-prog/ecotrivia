import type { CartItem } from '@ecotrivia/shared-utility';
import { formatPrice, MAX_CART_ITEM_QUANTITY } from '@ecotrivia/shared-utility';
import { Icon, IconButton, QuantityInput } from '@/components';
import { PATHS } from '@/router/paths';
import { Controls, Details, InStock, Line, Name, Option, Short, Thumb, TotalCell, UnitPrice } from './CartLine.style';

interface Props {
  item: CartItem;
  busy?: boolean;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

/**
 * One cart row. Wide screens: product | price | stepper + bin | total, under the table headings.
 * Below 900px: a card with the photo on the left, details on the right, and the stepper and bin underneath.
 */
export function CartLine({ item, busy, onQuantityChange, onRemove }: Props) {
  const href = PATHS.product(item.slug);
  const max = Math.max(1, Math.min(item.stock ?? MAX_CART_ITEM_QUANTITY, MAX_CART_ITEM_QUANTITY));
  const short = item.stock !== undefined && item.stock < item.quantity;
  const lineTotal = formatPrice(item.unitPrice * item.quantity);

  return (
    <Line $busy={busy} aria-busy={busy}>
      <Thumb to={href} tabIndex={-1} aria-hidden>
        {item.imageUrl ? <img src={item.imageUrl} alt="" width={112} height={112} /> : <Icon name="sprout" size={32} strokeWidth={1.2} />}
      </Thumb>
      <Details>
        <Name to={href}>{item.name}</Name>
        {item.variantName && <Option>{item.variantName}</Option>}
        {short ? (
          <Short role="alert">{item.stock === 0 ? 'Out of stock now: remove it to check out' : `Only ${item.stock} left: lower the quantity`}</Short>
        ) : (
          <InStock><Icon name="check" size={12} strokeWidth={3} /> In Stock</InStock>
        )}
      </Details>
      <UnitPrice>
        <span className="visually-hidden">Price </span>
        {formatPrice(item.unitPrice)}
        {item.compareAtPrice && item.compareAtPrice > item.unitPrice && <s>{formatPrice(item.compareAtPrice)}</s>}
      </UnitPrice>
      <Controls>
        <QuantityInput compact itemName={item.name} value={item.quantity} max={max} disabled={busy} onChange={onQuantityChange} onRemove={onRemove} />
        <IconButton icon="trash" size="sm" aria-label={`Remove ${item.name}`} disabled={busy} onClick={onRemove} />
      </Controls>
      <TotalCell><span className="visually-hidden">Total </span>{lineTotal}</TotalCell>
    </Line>
  );
}
