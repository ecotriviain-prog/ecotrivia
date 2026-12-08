import styled from 'styled-components';
import { textStyle } from '@/theme';
import { Table } from '../shared/AdminTable.style';

export const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};

  select { width: 230px; min-height: 40px; }
`;

export const Thumb = styled.span`
  display: block;
  width: 56px;
  height: 56px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  img { display: block; width: 100%; height: 100%; object-fit: cover; }
`;

export const NoPhoto = styled(Thumb)`
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const ProductName = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  a {
    ${textStyle('titleSm')}
    color: ${({ theme }) => theme.colors.text};
    text-decoration: none;
    overflow-wrap: anywhere;
    &:hover { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
  }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Money = styled.span`
  ${textStyle('titleSm')}
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.text};
`;

export const StockText = styled.span<{ $tone: 'ok' | 'low' | 'out' }>`
  ${textStyle('labelMd')}
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $tone }) =>
    $tone === 'out' ? theme.colors.error : $tone === 'low' ? theme.colors.warning : theme.colors.text};
`;

export const Pager = styled.nav`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.sm};
  ${textStyle('labelLg')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;

/**
 * Fixed column widths: the small columns get what they need and the product name gets
 * all the rest, instead of the browser handing spare room to Category.
 */
export const ProductTable = styled(Table)`
  table-layout: fixed;
  /* Fixed columns add up to ~740px: leave the name at least ~260px before scrolling sideways. */
  min-width: 1000px;
`;

/** The on/off switch with the status in words beside it. */
export const StatusCell = styled.div<{ $tone: 'on' | 'off' | 'archived' }>`
  ${textStyle('labelMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  white-space: nowrap;
  color: ${({ theme, $tone }) => ($tone === 'on' ? theme.colors.primary : $tone === 'archived' ? theme.colors.textMuted : theme.colors.textSecondary)};
`;
