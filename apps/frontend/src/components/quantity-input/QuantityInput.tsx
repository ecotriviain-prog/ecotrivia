import { MAX_CART_ITEM_QUANTITY } from '@ecotrivia/shared-utility';
import { Icon } from '../icon';
import { StepButton, Value, Wrapper } from './QuantityInput.style';

interface Props {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  disabled?: boolean;
}

export function QuantityInput({ value, onChange, max = MAX_CART_ITEM_QUANTITY, disabled }: Props) {
  return (
    <Wrapper>
      <StepButton type="button" aria-label="Decrease quantity" disabled={disabled || value <= 1} onClick={() => onChange(value - 1)}>
        <Icon name="minus" size={16} />
      </StepButton>
      <Value aria-live="polite">{value}</Value>
      <StepButton type="button" aria-label="Increase quantity" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
        <Icon name="plus" size={16} />
      </StepButton>
    </Wrapper>
  );
}
