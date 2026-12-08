import { ButtonHTMLAttributes } from 'react';
import { Icon, IconName } from '../icon';
import { Count, IconButtonSize, IconButtonVariant, StyledIconButton } from './IconButton.style';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconName;
  /** Required: icon-only buttons need an accessible name. */
  'aria-label': string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  /** Small counter bubble, e.g. cart item count. */
  count?: number;
}

export function IconButton({ icon, variant = 'ghost', size = 'md', count, type = 'button', ...rest }: IconButtonProps) {
  return (
    <StyledIconButton type={type} $variant={variant} $size={size} {...rest}>
      <Icon name={icon} size={size === 'sm' ? 16 : 20} />
      {!!count && <Count key={count} aria-hidden>{count > 99 ? '99+' : count}</Count>}
    </StyledIconButton>
  );
}
