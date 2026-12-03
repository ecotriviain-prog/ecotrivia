import type { CartItem } from '@ecotrivia/shared-utility';
import { formatPrice } from '@ecotrivia/shared-utility';
import { Button, Icon, QuantityInput } from '@/components';
import { PATHS } from '@/router/paths';
import { Details, Line, LineTotal, Name, Thumb, UnitPrice } from './CartLine.style';

interface Props {
  item: CartItem;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export function CartLine({ item, onQuantityChange, onRemove }: Props) {
  return (
    <Line>
      <Thumb>{item.imageUrl ? <img src={item.imageUrl} alt="" /> : <Icon name="sprout" size={40} strokeWidth={1.2} />}</Thumb>
      <Details>
        <Name to={PATHS.product(item.slug)}>{item.name}</Name>
        <UnitPrice>{formatPrice(item.unitPrice)} each</UnitPrice>
        <Button variant="ghost" size="sm" startIcon="trash" onClick={onRemove}>Remove</Button>
      </Details>
      <QuantityInput value={item.quantity} onChange={onQuantityChange} />
      <LineTotal>{formatPrice(item.unitPrice * item.quantity)}</LineTotal>
    </Line>
  );
}
