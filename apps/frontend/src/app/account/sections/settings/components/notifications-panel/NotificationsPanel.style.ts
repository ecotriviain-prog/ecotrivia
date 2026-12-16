import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Rows = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const Row = styled.li`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md} 0;
  & + & { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }

  > svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  > span { ${textStyle('bodySm')} flex: 1; display: grid; gap: 2px; min-width: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  strong { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
`;
