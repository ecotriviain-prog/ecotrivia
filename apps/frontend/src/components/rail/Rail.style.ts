import styled, { css } from 'styled-components';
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

export const Slot = styled.li`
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
