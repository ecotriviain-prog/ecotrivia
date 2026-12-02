import { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon, IconName } from '../icon';
import { ButtonSize, ButtonVariant, StyledButton } from './Button.style';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  startIcon?: IconName;
  endIcon?: IconName;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  startIcon,
  endIcon,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const iconSize = size === 'sm' ? 16 : 18;
  return (
    <StyledButton type={type} $variant={variant} $size={size} $fullWidth={fullWidth} {...rest}>
      {startIcon && <Icon name={startIcon} size={iconSize} />}
      {children}
      {endIcon && <Icon name={endIcon} size={iconSize} />}
    </StyledButton>
  );
}
