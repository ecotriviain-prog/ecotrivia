import type { ComparisonMark } from '@ecotrivia/shared-utility';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Scroll = styled.div`
  overflow-x: auto;
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: ${({ theme }) => theme.shadow.md};
`;

export const Table = styled.table`
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};

  thead th {
    ${textStyle('titleLg')}
    font-family: ${({ theme }) => theme.fonts.headline};
    background: ${({ theme }) => theme.colors.primaryStrong};
    color: ${({ theme }) => theme.colors.onPrimary};
    padding: ${({ theme }) => theme.space.md};
  }
  thead td {
    background: ${({ theme }) => theme.colors.primaryStrong};
  }
  tbody th {
    ${textStyle('titleMd')}
    text-align: left;
    padding: ${({ theme }) => theme.space.md};
    width: 28%;
  }
  tbody td {
    ${textStyle('bodySm')}
    text-align: center;
    padding: ${({ theme }) => theme.space.sm};
    color: ${({ theme }) => theme.colors.textSecondary};
    vertical-align: middle;

    span:last-child:not(:first-child) {
      display: block;
      margin-top: ${({ theme }) => theme.space.xxs};
    }
  }
  tbody tr + tr > * {
    border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  }
  [data-us] {
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
    font-weight: 600;
  }
  tbody td[data-us] {
    color: ${({ theme }) => theme.colors.onPrimary};
    border-top-color: rgba(255, 255, 255, 0.2);
  }

  ${media.sm} {
    tbody th {
      ${textStyle('titleSm')}
      padding: ${({ theme }) => theme.space.sm};
    }
  }
`;

export const Mark = styled.span<{ $mark: ComparisonMark }>`
  display: inline-flex;
  color: ${({ theme, $mark }) => ($mark === 'YES' ? theme.colors.success : $mark === 'NO' ? theme.colors.error : theme.colors.warning)};

  td[data-us] & {
    color: ${({ theme }) => theme.colors.onPrimary};
  }
`;
