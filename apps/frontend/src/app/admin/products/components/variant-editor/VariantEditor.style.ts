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
