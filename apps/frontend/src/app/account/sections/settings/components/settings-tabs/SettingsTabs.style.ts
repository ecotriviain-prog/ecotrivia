import styled, { css } from 'styled-components';
import { textStyle } from '@/theme';

export const Tabs = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const Tab = styled.button<{ $on: boolean }>`
  ${textStyle('titleSm')}
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 22px;
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.text};
  font-weight: 600;
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast};
  &:hover { background: ${({ theme }) => theme.colors.surfaceContainerHigh}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  ${({ theme, $on }) =>
    $on &&
    css`
      border-color: ${theme.colors.primaryStrong};
      background: ${theme.colors.primaryStrong};
      color: ${theme.colors.onPrimary};
      &:hover { background: ${theme.colors.primaryStrong}; }
    `}
`;
