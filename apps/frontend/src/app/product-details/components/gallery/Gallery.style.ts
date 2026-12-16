import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** With several photos, a column of thumbnails sits left of the big photo (phones: dots below instead). */
export const Root = styled.div<{ $thumbs?: boolean }>`
  display: grid;
  grid-template-columns: ${({ $thumbs }) => ($thumbs ? '88px minmax(0, 1fr)' : 'minmax(0, 1fr)')};
  gap: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  min-width: 0;

  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;

/** The big photo's place: holds the sliding track and the back / next arrows over it. */
export const Stage = styled.div`
  position: relative;
  grid-column: -2;
  grid-row: 1;
  min-width: 0;
`;

export const Arrow = styled.div<{ $side: 'prev' | 'next' }>`
  position: absolute;
  top: 50%;
  ${({ $side, theme }) => ($side === 'prev' ? `left: ${theme.space.sm};` : `right: ${theme.space.sm};`)}
  transform: translateY(-50%);

  & > button {
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.surface}E6;
    box-shadow: ${({ theme }) => theme.shadow.md};
  }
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
  grid-column: 1 / -1;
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

/** Fills the row the big photo sets, scrolling when there are more thumbnails than fit. */
export const ThumbColumn = styled.div`
  position: relative;
  grid-column: 1;
  grid-row: 1;

  ${media.sm} { display: none; }
`;

export const Thumbs = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
  overflow-y: auto;
  scrollbar-width: thin;
  padding: 2px;
`;

export const Thumb = styled.button`
  flex-shrink: 0;
  width: 100%;
  aspect-ratio: 1;
  padding: 0;
  border: 2px solid transparent;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  overflow: hidden;
  cursor: pointer;
  box-shadow: ${({ theme }) => theme.shadow.sm};
  transition: opacity ${({ theme }) => theme.transition.fast}, border-color ${({ theme }) => theme.transition.fast};

  img { display: block; width: 100%; height: 100%; object-fit: cover; }
  &:hover { border-color: ${({ theme }) => theme.colors.outline}; }
  &[aria-current='true'] { border-color: ${({ theme }) => theme.colors.primary}; }
`;

/** The photo's author and licence, under the big photo. */
export const Credit = styled.p`
  ${textStyle('bodySm')}
  grid-column: -2;
  margin: 0;
  overflow-wrap: anywhere;
  color: ${({ theme }) => theme.colors.textMuted};

  a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
  a:hover { color: ${({ theme }) => theme.colors.primary}; }
`;
