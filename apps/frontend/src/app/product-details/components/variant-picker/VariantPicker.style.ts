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

/** A colour circle; a diagonal line marks one that can't be bought with the other choices. */
export const Swatch = styled.label<{ $color: string; $checked: boolean; $unavailable: boolean }>`
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid ${({ theme, $checked }) => ($checked ? theme.colors.primary : 'transparent')};
  padding: 3px;
  cursor: pointer;

  &::before {
    content: '';
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: ${({ $color }) => $color};
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.18);
    opacity: ${({ $unavailable }) => ($unavailable ? 0.45 : 1)};
  }
  &::after {
    content: '';
    display: ${({ $unavailable }) => ($unavailable ? 'block' : 'none')};
    position: absolute;
    left: 50%;
    top: 6px;
    bottom: 6px;
    width: 2px;
    background: ${({ theme }) => theme.colors.textMuted};
    transform: translateX(-50%) rotate(45deg);
  }

  input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  &:hover { border-color: ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.outline)}; }
  &:focus-within { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;
