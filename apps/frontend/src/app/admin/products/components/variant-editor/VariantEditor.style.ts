import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Rows = styled.table`
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0 ${({ theme }) => theme.space.xs};

  th {
    ${textStyle('labelSm')}
    padding: 0 ${({ theme }) => theme.space.xs};
    text-align: left;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    white-space: nowrap;
    color: ${({ theme }) => theme.colors.textMuted};
  }
  td { padding: 0 ${({ theme }) => theme.space.xs}; vertical-align: top; }
  td:first-child, th:first-child { padding-left: 0; }
  td:last-child, th:last-child { padding-right: 0; }
  input[aria-invalid='true'] { border-color: ${({ theme }) => theme.colors.error}; }
`;

/** ₹ in front of a price box. */
export const Money = styled.div`
  position: relative;

  &::before {
    content: '₹';
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: ${({ theme }) => theme.colors.textMuted};
    pointer-events: none;
  }
  input { padding-left: 28px; }
`;

export const Sub = styled.div<{ $tone?: 'ok' | 'warn' | 'error' }>`
  ${textStyle('bodySm')}
  margin-top: 4px;
  min-height: 18px;
  color: ${({ theme, $tone }) =>
    $tone === 'error' ? theme.colors.error : $tone === 'warn' ? theme.colors.warning : theme.colors.textMuted};
`;

export const RowTools = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  min-height: 46px;
`;

export const Top = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};
  margin-bottom: ${({ theme }) => theme.space.sm};
`;

export const LabelField = styled.label`
  ${textStyle('labelLg')}
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  width: 280px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

/** "Fill in for …" bar above a long list of variants. */
export const Bulk = styled.div`
  display: grid;
  grid-template-columns: 220px repeat(3, minmax(0, 130px)) auto;
  align-items: end;
  gap: ${({ theme }) => theme.space.xs};
  margin: ${({ theme }) => theme.space.sm} 0;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  label { ${textStyle('labelMd')} display: grid; gap: 4px; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const BulkTitle = styled.p`
  ${textStyle('titleSm')}
  grid-column: 1 / -1;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};

  span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const VariantName = styled.div`
  ${textStyle('labelMd')}
  display: flex;
  align-items: center;
  min-height: 46px;
  color: ${({ theme }) => theme.colors.text};

  /* Parts wrap as whole words: "Medium / Ceramic / ● White". */
  > span { display: block; }
  i { font-style: normal; margin: 0 4px; color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Dot = styled.span<{ $color: string }>`
  display: inline-block;
  vertical-align: -2px;
  margin-right: 4px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.2);
`;

export const Section = styled.h3`
  ${textStyle('titleSm')}
  margin: ${({ theme }) => theme.space.md} 0 ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.colors.text};
`;
