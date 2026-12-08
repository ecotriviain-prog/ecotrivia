import { MAX_CART_ITEM_QUANTITY } from '@ecotrivia/shared-utility';
import { Icon } from '../icon';
import { StepButton, Value, Wrapper } from './QuantityInput.style';

interface Props {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  disabled?: boolean;
  /** Smaller pill (cart lines). */
  compact?: boolean;
  /** Item name for the buttons' labels, e.g. "Decrease quantity of Peace Lily". */
  itemName?: string;
  /** Cart lines: "−" at 1 removes the item instead of stopping there. */
  onRemove?: () => void;
}

export function QuantityInput({ value, onChange, max = MAX_CART_ITEM_QUANTITY, disabled, compact, itemName, onRemove }: Props) {
  const of = itemName ? ` of ${itemName}` : '';
  const removes = !!onRemove && value <= 1;
  return (
    <Wrapper $compact={compact}>
      <StepButton
        $compact={compact}
        type="button"
        aria-label={removes ? `Remove ${itemName ?? 'item'} from cart` : `Decrease quantity${of}`}
        title={removes ? 'Remove' : undefined}
        disabled={disabled || (value <= 1 && !onRemove)}
        onClick={() => (removes ? onRemove!() : onChange(value - 1))}
      >
        <Icon name="minus" size={compact ? 14 : 16} />
      </StepButton>
      <Value $compact={compact} aria-live="polite">{value}</Value>
      <StepButton $compact={compact} type="button" aria-label={`Increase quantity${of}`} disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
        <Icon name="plus" size={compact ? 14 : 16} />
      </StepButton>
    </Wrapper>
  );
}
