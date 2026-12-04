import type { CartItem } from '@ecotrivia/shared-utility';
import { formatPrice, MAX_CART_ITEM_QUANTITY } from '@ecotrivia/shared-utility';
import { Button, Icon, QuantityInput } from '@/components';
import { PATHS } from '@/router/paths';
import { Details, Line, LineTotal, Name, Option, Short, Thumb, UnitPrice } from './CartLine.style';

interface Props {
  item: CartItem;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export function CartLine({ item, onQuantityChange, onRemove }: Props) {
  return (
    <Line>
      <Thumb>{item.imageUrl ? <img src={item.imageUrl} alt="" width={96} height={96} /> : <Icon name="sprout" size={40} strokeWidth={1.2} />}</Thumb>
      <Details>
        <Name to={PATHS.product(item.slug)}>{item.name}</Name>
        {item.variantName && <Option>{item.variantName}</Option>}
        <UnitPrice>
          {formatPrice(item.unitPrice)} each
          {item.compareAtPrice && item.compareAtPrice > item.unitPrice && <s> {formatPrice(item.compareAtPrice)}</s>}
        </UnitPrice>
        {item.stock !== undefined && item.stock < item.quantity && (
          <Short role="alert">{item.stock === 0 ? 'Out of stock now: remove it to check out' : `Only ${item.stock} left: lower the quantity`}</Short>
        )}
        <Button variant="ghost" size="sm" startIcon="trash" onClick={onRemove}>Remove</Button>
      </Details>
      <QuantityInput value={item.quantity} onChange={onQuantityChange} max={Math.max(1, Math.min(item.stock ?? MAX_CART_ITEM_QUANTITY, MAX_CART_ITEM_QUANTITY))} />
      <LineTotal>{formatPrice(item.unitPrice * item.quantity)}</LineTotal>
    </Line>
  );
}
