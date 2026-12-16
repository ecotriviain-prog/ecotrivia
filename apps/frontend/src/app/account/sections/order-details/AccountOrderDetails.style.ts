import { Link } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

export const BackLink = styled(Link)`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  justify-self: start;
  margin-bottom: -${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.primaryStrong};
  font-weight: 600;
  text-decoration: none;
  &:hover { text-decoration: underline; }
`;

/** The order ID card and the receipt button, to the right of the title. */
export const HeadSide = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  ${media.sm} { width: 100%; > * { flex: 1 1 100%; } }
`;

/** Items on the left, the order summary on the right; stacked on tablets and phones. */
export const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(280px, 1fr);
  align-items: start;
  gap: ${({ theme }) => theme.space.lg};
  ${media.lg} { grid-template-columns: minmax(0, 1fr); }
`;

export const Cards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: ${({ theme }) => theme.space.md};
`;

export const Notice = styled.div<{ $tone?: 'warning' | 'error' | 'success' }>`
  ${textStyle('bodyMd')}
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  padding: 12px 16px;
  border-radius: ${({ theme }) => theme.radius.md};
  ${({ theme, $tone = 'warning' }) =>
    $tone === 'error'
      ? css`background: ${theme.colors.errorContainer}; color: ${theme.colors.error};`
      : $tone === 'success'
        ? css`background: ${theme.colors.primaryContainer}; color: ${theme.colors.onPrimaryContainer};`
        : css`background: ${theme.colors.tertiaryContainer}; color: ${theme.colors.onTertiaryContainer};`}

  > span { flex: 1 1 240px; }
  > svg { flex-shrink: 0; }
`;

/** "Back" on the left; Cancel and Buy again together on the right. */
export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm};
  > :first-child { margin-right: auto; }
  ${media.sm} { > * { flex: 1 1 100%; } > :first-child { margin-right: 0; } }
`;

export const Aside = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
