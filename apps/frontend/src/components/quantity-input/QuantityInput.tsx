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
}

export function QuantityInput({ value, onChange, max = MAX_CART_ITEM_QUANTITY, disabled, compact, itemName }: Props) {
  const of = itemName ? ` of ${itemName}` : '';
  return (
    <Wrapper $compact={compact}>
      <StepButton $compact={compact} type="button" aria-label={`Decrease quantity${of}`} disabled={disabled || value <= 1} onClick={() => onChange(value - 1)}>
        <Icon name="minus" size={compact ? 14 : 16} />
      </StepButton>
      <Value $compact={compact} aria-live="polite">{value}</Value>
      <StepButton $compact={compact} type="button" aria-label={`Increase quantity${of}`} disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
        <Icon name="plus" size={compact ? 14 : 16} />
      </StepButton>
    </Wrapper>
  );
}
