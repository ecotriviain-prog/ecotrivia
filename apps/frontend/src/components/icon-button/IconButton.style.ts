import styled, { css, DefaultTheme } from 'styled-components';

export type IconButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'tertiaryDeep' | 'danger' | 'inverted' | 'ghost';
export type IconButtonSize = 'sm' | 'md' | 'lg';

const SIZES: Record<IconButtonSize, number> = { sm: 32, md: 40, lg: 48 };

const variantStyles = (theme: DefaultTheme, variant: IconButtonVariant) => {
  const c = theme.colors;
  return {
    primary: css`background: ${c.primaryStrong}; color: ${c.onPrimary}; &:hover:not(:disabled) { background: ${c.primaryHover}; }`,
    secondary: css`background: ${c.secondaryStrong}; color: ${c.onPrimary}; &:hover:not(:disabled) { background: ${c.onSecondaryContainer}; }`,
    tertiary: css`background: ${c.tertiaryStrong}; color: ${c.tertiaryContainer}; &:hover:not(:disabled) { background: ${c.tertiaryDeep}; }`,
    tertiaryDeep: css`background: ${c.tertiaryDeep}; color: ${c.onTertiary}; &:hover:not(:disabled) { background: ${c.onTertiaryContainer}; }`,
    danger: css`background: ${c.error}; color: ${c.onPrimary}; &:hover:not(:disabled) { filter: brightness(0.9); }`,
    inverted: css`background: ${c.inverseSurface}; color: ${c.onInverseSurface}; &:hover:not(:disabled) { background: ${c.text}; }`,
    ghost: css`background: transparent; color: ${c.text}; &:hover:not(:disabled) { background: ${c.surfaceContainerHigh}; }`,
  }[variant];
};

export const StyledIconButton = styled.button<{ $variant: IconButtonVariant; $size: IconButtonSize }>`
  position: relative;
  display: inline-grid;
  place-items: center;
  width: ${({ $size }) => SIZES[$size]}px;
  height: ${({ $size }) => SIZES[$size]}px;
  border: none;
  border-radius: ${({ theme }) => theme.radius.none};
  cursor: pointer;
  flex-shrink: 0;
  transition: background ${({ theme }) => theme.transition.fast};
  ${({ theme, $variant }) => variantStyles(theme, $variant)}

  &:disabled { opacity: 0.45; cursor: not-allowed; }
`;

export const Count = styled.span`
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.tertiary};
  color: ${({ theme }) => theme.colors.onTertiary};
  font-family: ${({ theme }) => theme.fonts.label};
  font-size: 0.6875rem;
  font-weight: 700;
`;
