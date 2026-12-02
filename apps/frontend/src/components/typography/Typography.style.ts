import styled, { DefaultTheme } from 'styled-components';
import { textStyle, TypeVariant } from '@/theme';

export type TextTone = 'default' | 'secondary' | 'muted' | 'primary' | 'tertiary' | 'error' | 'inverse';

const toneColor = (theme: DefaultTheme, tone: TextTone) =>
  ({
    default: theme.colors.text,
    secondary: theme.colors.textSecondary,
    muted: theme.colors.textMuted,
    primary: theme.colors.primary,
    tertiary: theme.colors.tertiaryStrong,
    error: theme.colors.error,
    inverse: theme.colors.textOnDark,
  })[tone];

interface StyledTextProps {
  $variant: TypeVariant;
  $tone: TextTone;
  $align?: 'left' | 'center' | 'right';
}

export const StyledText = styled.p<StyledTextProps>`
  ${({ $variant }) => textStyle($variant)}
  color: ${({ theme, $tone }) => toneColor(theme, $tone)};
  text-align: ${({ $align }) => $align ?? 'inherit'};
  margin: 0;
`;

export const StyledEyebrow = styled.p`
  ${textStyle('labelSm')}
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.tertiaryStrong};
  margin: 0;
`;
