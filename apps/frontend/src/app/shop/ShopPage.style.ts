import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Page = styled.div`
  padding: ${({ theme }) => theme.space.xl} 0 ${({ theme }) => theme.space.xxl};

  ${media.sm} { padding-top: ${({ theme }) => theme.space.lg}; }
`;

export const TitleBlock = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xxs};
  margin-bottom: ${({ theme }) => theme.space.lg};
`;

/** FILTER on the left, Sort by on the right; sticks under the header while scrolling. */
export const Bar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.sm} 0;
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  margin-bottom: ${({ theme }) => theme.space.md};
  /* Scrolled back into view after a filter change: stop below the sticky header. */
  scroll-margin-top: calc(${({ theme }) => theme.layout.headerTotalHeight} + ${({ theme }) => theme.space.sm});

  ${media.md} { scroll-margin-top: calc(64px + ${({ theme }) => theme.space.sm}); }
  ${media.sm} { scroll-margin-top: calc(112px + ${({ theme }) => theme.space.sm}); }
`;

export const FilterButton = styled.button`
  ${textStyle('labelLg')}
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  min-height: 40px;
  padding: 0 ${({ theme }) => theme.space.sm} 0 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.text};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Dot = styled.span`
  position: absolute;
  top: 6px;
  left: 14px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.primary};
  box-shadow: 0 0 0 2px ${({ theme }) => theme.colors.surface};
`;

export const SortLabel = styled.label`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  min-width: 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  select { width: auto; max-width: 190px; }

  ${media.sm} {
    span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    select { max-width: 170px; }
  }
`;

/** The grid; faded and not clickable while the products for new filters load. */
export const Results = styled.div<{ $stale: boolean }>`
  opacity: ${({ $stale }) => ($stale ? 0.45 : 1)};
  pointer-events: ${({ $stale }) => ($stale ? 'none' : 'auto')};
  transition: opacity ${({ theme }) => theme.transition.base};

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

/** Category circles: the row runs to the screen edges (swipes edge to edge); the first circle lines up with the title. */
export const Circles = styled.div`
  margin: 0 calc(-1 * ${({ theme }) => theme.layout.gutter});

  ul { padding: 0 ${({ theme }) => theme.layout.gutter}; }

  ${media.sm} {
    margin: 0 calc(-1 * ${({ theme }) => theme.space.md});
    ul { padding: 0 ${({ theme }) => theme.space.md}; }
  }
`;
