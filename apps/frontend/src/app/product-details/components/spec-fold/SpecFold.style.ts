import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Fold = styled.details`
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  overflow: hidden;

  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({ theme }) => theme.space.md};
    min-height: 52px;
    padding: 0 ${({ theme }) => theme.space.md};
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
    cursor: pointer;
    list-style: none;

    &::-webkit-details-marker { display: none; }
    &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primaryStrong}; outline-offset: 2px; }
    svg { flex-shrink: 0; transition: transform ${({ theme }) => theme.transition.base}; }
  }
  h2 { ${textStyle('titleSm')} margin: 0; }
  &[open] summary svg { transform: rotate(45deg); }
  &[open] { border: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;

  th, td {
    ${textStyle('bodyMd')}
    padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
    text-align: left;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  th { width: 42%; font-weight: 600; color: ${({ theme }) => theme.colors.text}; }
  td { color: ${({ theme }) => theme.colors.textSecondary}; }
  tr:nth-child(even) { background: ${({ theme }) => theme.colors.surfaceContainer}; }
`;
