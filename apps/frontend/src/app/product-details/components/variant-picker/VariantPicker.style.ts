import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Root = styled.fieldset`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 0;
  margin: 0;
  padding: 0;
  border: none;
`;

export const Legend = styled.legend`
  ${textStyle('labelLg')}
  margin-bottom: ${({ theme }) => theme.space.sm};
  padding: 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  strong { color: ${({ theme }) => theme.colors.text}; }
`;

export const Choices = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Choice = styled.label<{ $checked: boolean; $soldOut: boolean }>`
  ${textStyle('labelLg')}
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 ${({ theme }) => theme.space.md};
  border: 1.5px solid ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.outline)};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $checked }) => ($checked ? theme.colors.primaryContainer : theme.colors.surface)};
  color: ${({ theme, $soldOut }) => ($soldOut ? theme.colors.textMuted : theme.colors.text)};
  text-decoration: ${({ $soldOut }) => ($soldOut ? 'line-through' : 'none')};
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.transition.fast}, background ${({ theme }) => theme.transition.fast};

  input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  small { ${textStyle('bodySm')} text-decoration: none; }
  &:hover { border-color: ${({ theme }) => theme.colors.primary}; }
  &:focus-within { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;
