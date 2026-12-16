import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

type State = 'done' | 'current' | 'next';

export const Steps = styled.ol`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  width: 100%;
  margin: 0;
  padding: ${({ theme }) => theme.space.lg} 0 ${({ theme }) => theme.space.md};
  list-style: none;

  ${media.sm} { padding-top: ${({ theme }) => theme.space.md}; }
`;

/** Dot with its label underneath. */
export const Step = styled.li<{ $state: State }>`
  ${textStyle('labelMd')}
  display: grid;
  justify-items: center;
  gap: 6px;
  width: 136px;
  text-align: center;
  color: ${({ theme, $state }) => ($state === 'next' ? theme.colors.textMuted : theme.colors.primary)};
  font-weight: ${({ $state }) => ($state === 'next' ? 500 : 700)};
  letter-spacing: 0;

  ${media.sm} { width: 96px; font-size: 0.75rem; }
`;

export const Dot = styled.span<{ $state: State }>`
  ${textStyle('labelLg')}
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: ${({ theme }) => theme.radius.pill};
  ${({ theme, $state }) =>
    $state === 'next'
      ? css`background: ${theme.colors.outlineVariant}; color: ${theme.colors.textSecondary};`
      : css`background: ${theme.colors.primary}; color: ${theme.colors.onPrimary};`}
  ${({ theme, $state }) => $state === 'current' && css`box-shadow: 0 0 0 5px ${theme.colors.primaryContainer};`}
`;

/** The line between two dots, level with the dots' centres. */
export const Line = styled.li<{ $done?: boolean }>`
  flex: 0 1 96px;
  height: 2px;
  margin: 14px -28px 0;
  border-radius: 2px;
  background: ${({ theme, $done }) => ($done ? theme.colors.primary : theme.colors.outlineVariant)};

  ${media.sm} { margin: 14px -22px 0; }
`;
