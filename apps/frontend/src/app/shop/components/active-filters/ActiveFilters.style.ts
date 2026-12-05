import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Row = styled.ul`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  margin: 0 0 ${({ theme }) => theme.space.md};
  padding: 0;
  list-style: none;

  li + li[data-sep]::before {
    content: '';
    display: inline-block;
    width: 1px;
    height: 16px;
    margin-right: ${({ theme }) => theme.space.sm};
    vertical-align: middle;
    background: ${({ theme }) => theme.colors.outline};
  }
`;

export const Chip = styled.button<{ $strong?: boolean }>`
  ${textStyle('bodySm')}
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 32px;
  padding: 0 ${({ theme }) => theme.space.xs};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.xs};
  background: none;
  color: ${({ theme, $strong }) => ($strong ? theme.colors.text : theme.colors.textSecondary)};
  font-weight: ${({ $strong }) => ($strong ? 600 : 400)};
  cursor: pointer;

  &:hover { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; }
`;
