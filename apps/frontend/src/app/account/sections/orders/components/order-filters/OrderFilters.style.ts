import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

export const Bar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};
  padding-bottom: ${({ theme }) => theme.space.sm};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  ${media.md} { flex-direction: column; align-items: stretch; }
`;

/** One row; slides sideways on narrow phones. */
export const Tabs = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.xs};
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const Tab = styled.button<{ $active: boolean }>`
  ${textStyle('labelLg')}
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast};

  &:hover { background: ${({ theme }) => theme.colors.surfaceContainer}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  ${({ theme, $active }) =>
    $active &&
    css`
      border-color: ${theme.colors.primaryStrong};
      background: ${theme.colors.primaryStrong};
      color: ${theme.colors.onPrimary};
      &:hover { background: ${theme.colors.primaryStrong}; }
    `}
`;

export const Count = styled.span<{ $active: boolean }>`
  ${textStyle('labelSm')}
  min-width: 22px;
  padding: 2px 7px;
  border-radius: ${({ theme }) => theme.radius.pill};
  text-align: center;
  font-weight: 700;
  background: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.surfaceContainerHigh)};
  color: ${({ theme, $active }) => ($active ? theme.colors.onPrimary : theme.colors.textSecondary)};
`;

/** A native select dressed as a pill, with our own icons around it. */
export const Period = styled.label`
  position: relative;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  color: ${({ theme }) => theme.colors.primaryStrong};

  svg { position: absolute; pointer-events: none; }
  svg:first-child { left: 14px; }
  svg:last-child { right: 12px; }

  select {
    ${textStyle('labelLg')}
    appearance: none;
    min-height: 40px;
    padding: 0 38px 0 38px;
    border: 1px solid ${({ theme }) => theme.colors.outline};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font-weight: 600;
    cursor: pointer;
    &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  }
`;
