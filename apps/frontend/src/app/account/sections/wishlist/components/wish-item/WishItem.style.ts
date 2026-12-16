import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Item = styled.li`
  display: grid;
  grid-template-rows: 1fr auto;
  gap: ${({ theme }) => theme.space.xs};
  min-width: 0;
`;

export const Remove = styled.button`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-weight: 600;
  cursor: pointer;
  transition: color ${({ theme }) => theme.transition.fast}, border-color ${({ theme }) => theme.transition.fast};

  &:hover { color: ${({ theme }) => theme.colors.error}; border-color: ${({ theme }) => theme.colors.error}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;
