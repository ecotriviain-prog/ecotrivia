import styled, { css, keyframes } from 'styled-components';
import { media } from '@/theme';
import type { RailPerView } from './Rail';

export const Frame = styled.div`
  position: relative;
`;

const cols = (n: number, gap: string) => css`
  grid-auto-columns: calc((100% - ${gap} * ${Math.ceil(n) - 1}) / ${n});
`;

export const Track = styled.ul<{ $per: RailPerView }>`
  list-style: none;
  margin: 0;
  padding: ${({ theme }) => theme.space.xxs} 0 ${({ theme }) => theme.space.sm};
  display: grid;
  grid-auto-flow: column;
  gap: ${({ theme }) => theme.space.md};
  ${({ $per, theme }) => cols($per.lg, theme.space.md)}
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }

  ${media.lg} {
    ${({ $per, theme }) => cols($per.md, theme.space.md)}
  }
  ${media.md} {
    ${({ $per, theme }) => cols($per.sm, theme.space.md)}
  }
  ${media.sm} {
    gap: ${({ theme }) => theme.space.sm};
    ${({ $per, theme }) => cols($per.xs, theme.space.sm)}
  }
`;

const rise = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
`;

/** One card's place in the row; cards rise in one after another when the row fills. */
export const Slot = styled.li`
  animation: ${rise} 420ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  &:nth-child(2) { animation-delay: 60ms; }
  &:nth-child(3) { animation-delay: 120ms; }
  &:nth-child(4) { animation-delay: 180ms; }
  &:nth-child(n + 5) { animation-delay: 240ms; }
  @media (prefers-reduced-motion: reduce) { animation: none; }

  scroll-snap-align: start;
  min-width: 0;
  display: flex;

  & > * {
    flex: 1;
    min-width: 0;
  }
`;

export const Arrow = styled.div<{ $side: 'start' | 'end' }>`
  position: absolute;
  top: 50%;
  ${({ $side }) => ($side === 'start' ? 'left: -20px;' : 'right: -20px;')}
  transform: translateY(-50%);
  z-index: 1;

  & > button {
    border-radius: ${({ theme }) => theme.radius.pill};
    box-shadow: ${({ theme }) => theme.shadow.md};
  }

  /* Phones and tablets swipe instead. */
  ${media.md} {
    display: none;
  }
`;

/** Position dots: only where swiping replaces the arrows. Decorative (the row itself scrolls). */
export const Dots = styled.div`
  display: none;
  justify-content: center;
  gap: 6px;
  padding-top: ${({ theme }) => theme.space.xs};

  ${media.md} {
    display: flex;
  }
`;

export const Dot = styled.span<{ $on: boolean }>`
  width: ${({ $on }) => ($on ? '18px' : '6px')};
  height: 6px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $on }) => ($on ? theme.colors.primary : theme.colors.outlineVariant)};
  transition: width ${({ theme }) => theme.transition.fast}, background ${({ theme }) => theme.transition.fast};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
