import styled from 'styled-components';
import { media } from '@/theme';

export const Root = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 0;
`;

export const Track = styled.div`
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  overscroll-behavior-x: contain;

  &::-webkit-scrollbar { display: none; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Slide = styled.div`
  flex: 0 0 100%;
  aspect-ratio: 1;
  scroll-snap-align: start;

  img { display: block; width: 100%; height: 100%; object-fit: cover; }
`;

export const Dots = styled.div`
  display: none;
  justify-content: center;
  gap: 6px;

  ${media.sm} { display: flex; }
`;

export const Dot = styled.span<{ $on: boolean }>`
  width: ${({ $on }) => ($on ? 18 : 6)}px;
  height: 6px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $on }) => ($on ? theme.colors.primary : theme.colors.outline)};
  transition: width ${({ theme }) => theme.transition.base};
`;

export const Thumbs = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
  gap: ${({ theme }) => theme.space.xs};
  max-width: calc(6 * 96px + 5 * 8px);

  ${media.sm} { display: none; }
`;

export const Thumb = styled.button`
  aspect-ratio: 1;
  padding: 0;
  border: 2px solid transparent;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  overflow: hidden;
  cursor: pointer;
  opacity: 0.75;
  transition: opacity ${({ theme }) => theme.transition.fast}, border-color ${({ theme }) => theme.transition.fast};

  img { display: block; width: 100%; height: 100%; object-fit: cover; }
  &:hover { opacity: 1; }
  &[aria-current='true'] { opacity: 1; border-color: ${({ theme }) => theme.colors.primary}; }
`;
