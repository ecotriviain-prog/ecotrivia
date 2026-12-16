import styled, { css } from 'styled-components';
import { textStyle } from '@/theme';

export const Head = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm};
  margin-bottom: ${({ theme }) => theme.space.xs};

  span { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.textSecondary}; }
  a { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.primaryStrong}; font-weight: 600; }
`;

export const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Option = styled.button<{ $on: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.sm};
  width: 100%;
  padding: 12px 14px;
  border: 1.5px solid ${({ theme, $on }) => ($on ? theme.colors.primary : theme.colors.outlineVariant)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $on }) => ($on ? theme.colors.surfaceContainer : theme.colors.surface)};
  text-align: left;
  cursor: pointer;
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  > span { display: grid; gap: 2px; min-width: 0; }
  strong {
    ${textStyle('titleSm')}
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: ${({ theme }) => theme.colors.text};
    font-weight: 700;
  }
  small {
    ${textStyle('labelSm')}
    padding: 1px 8px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primaryContainer};
    color: ${({ theme }) => theme.colors.onPrimaryContainer};
    font-weight: 700;
  }
  > span > span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
`;

export const Dot = styled.span<{ $on: boolean }>`
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border-radius: 50%;
  ${({ theme, $on }) =>
    $on
      ? css`border: 6px solid ${theme.colors.primary}; background: ${theme.colors.surface};`
      : css`border: 2px solid ${theme.colors.outlineStrong};`}
`;
