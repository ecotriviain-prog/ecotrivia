import styled, { css, DefaultTheme } from 'styled-components';
import { textStyle } from '@/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'inverted' | 'outlined' | 'tertiary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variantStyles = (theme: DefaultTheme, variant: ButtonVariant) => {
  const c = theme.colors;
  return {
    primary: css`
      background: ${c.primaryStrong};
      color: ${c.onPrimary};
      &:hover:not(:disabled) { background: ${c.primaryHover}; }
    `,
    secondary: css`
      background: ${c.secondaryContainer};
      color: ${c.onSecondaryContainer};
      &:hover:not(:disabled) { background: ${c.secondaryContainerHover}; }
    `,
    inverted: css`
      background: ${c.inverseSurface};
      color: ${c.onInverseSurface};
      &:hover:not(:disabled) { background: ${c.text}; }
    `,
    outlined: css`
      background: transparent;
      color: ${c.text};
      border-color: ${c.outlineStrong};
      &:hover:not(:disabled) { background: ${c.surfaceContainer}; border-color: ${c.text}; }
    `,
    tertiary: css`
      background: ${c.tertiaryStrong};
      color: ${c.onTertiary};
      &:hover:not(:disabled) { background: ${c.tertiaryDeep}; }
    `,
    ghost: css`
      background: transparent;
      color: ${c.text};
      &:hover:not(:disabled) { background: ${c.surfaceContainer}; }
    `,
    danger: css`
      background: ${c.error};
      color: ${c.onPrimary};
      &:hover:not(:disabled) { filter: brightness(0.9); }
    `,
  }[variant];
};

const sizeStyles = {
  sm: css`
    ${textStyle('labelMd')}
    min-height: 36px;
    padding: 0 14px;
  `,
  md: css`
    ${textStyle('labelLg')}
    min-height: 44px;
    padding: 0 22px;
  `,
  lg: css`
    ${textStyle('labelLg')}
    font-size: 1rem;
    min-height: 52px;
    padding: 0 30px;
  `,
};

interface StyledButtonProps {
  $variant: ButtonVariant;
  $size: ButtonSize;
  $fullWidth: boolean;
}

export const StyledButton = styled.button<StyledButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.xs};
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radius.none};
  cursor: pointer;
  white-space: nowrap;
  text-decoration: none;
  transition: background ${({ theme }) => theme.transition.fast},
    border-color ${({ theme }) => theme.transition.fast},
    color ${({ theme }) => theme.transition.fast};
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};

  ${({ $size }) => sizeStyles[$size]}
  ${({ theme, $variant }) => variantStyles(theme, $variant)}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
