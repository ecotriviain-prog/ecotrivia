import styled, { css } from 'styled-components';

export type CardVariant = 'filled' | 'outlined' | 'elevated';
export type CardPadding = 'none' | 'md' | 'lg';

export const Card = styled.div<{ $variant?: CardVariant; $padding?: CardPadding }>`
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: ${({ theme, $padding = 'lg' }) =>
    ({ none: '0', md: theme.space.md, lg: theme.space.lg })[$padding]};

  ${({ theme, $variant = 'filled' }) =>
    ({
      filled: css`
        background: ${theme.colors.surfaceContainer};
      `,
      outlined: css`
        background: ${theme.colors.surface};
        border: 1px solid ${theme.colors.outlineVariant};
      `,
      elevated: css`
        background: ${theme.colors.surface};
        box-shadow: ${theme.shadow.md};
      `,
    })[$variant]}
`;
