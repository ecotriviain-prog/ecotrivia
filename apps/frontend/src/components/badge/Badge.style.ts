import styled, { css } from 'styled-components';
import { textStyle } from '@/theme';

export type BadgeTone = 'primary' | 'secondary' | 'tertiary' | 'neutral' | 'error';

export const Badge = styled.span<{ $tone?: BadgeTone }>`
  ${textStyle('labelSm')}
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  text-transform: uppercase;
  border-radius: ${({ theme }) => theme.radius.xs};

  ${({ theme, $tone = 'primary' }) =>
    ({
      primary: css`background: ${theme.colors.primaryContainer}; color: ${theme.colors.onPrimaryContainer};`,
      secondary: css`background: ${theme.colors.secondaryContainer}; color: ${theme.colors.onSecondaryContainer};`,
      tertiary: css`background: ${theme.colors.tertiaryStrong}; color: ${theme.colors.onTertiary};`,
      neutral: css`background: ${theme.colors.inverseSurface}; color: ${theme.colors.onInverseSurface};`,
      error: css`background: ${theme.colors.errorContainer}; color: ${theme.colors.error};`,
    })[$tone]}
`;
