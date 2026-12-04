import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Scroll = styled.div`
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Table = styled.table`
  ${textStyle('bodyMd')}
  width: 100%;
  border-collapse: collapse;
  color: ${({ theme }) => theme.colors.text};

  caption { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

  th, td {
    padding: ${({ theme }) => `${theme.space.sm} ${theme.space.md}`};
    text-align: left;
    white-space: nowrap;
  }
  thead th {
    ${textStyle('labelMd')}
    background: ${({ theme }) => theme.colors.surfaceContainer};
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  tbody th { ${textStyle('labelLg')} }
  /* Size names stay in view while the rest scrolls. */
  th:first-child {
    position: sticky;
    left: 0;
    background: ${({ theme }) => theme.colors.surface};
  }
  thead th:first-child { background: ${({ theme }) => theme.colors.surfaceContainer}; }
  tbody tr + tr > * { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
  tbody tr[aria-current='true'] > * { background: ${({ theme }) => theme.colors.primaryContainer}; }
`;

export const Note = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: pre-line;
`;
