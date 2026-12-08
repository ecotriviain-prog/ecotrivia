import styled, { css } from 'styled-components';
import { media } from '@/theme';

export const Section = styled.section`
  position: relative;
  /* Full width even inside a flex column, where auto margins would shrink it to its content. */
  width: 100%;
  max-width: 1920px;
  margin: 0 auto;
  background: ${({ theme }) => theme.colors.surfaceContainer};
`;

/** Native horizontal scroller with snapping: swipe on touch, arrows / dots / autoplay elsewhere. */
export const Track = styled.div`
  display: flex;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

/** Same shape as the banners: 3 : 1 on wider screens, 4 : 5 on phones. */
const frame = css`
  aspect-ratio: 3 / 1;
  ${media.sm} { aspect-ratio: 4 / 5; }
`;

export const Slide = styled.div`
  ${frame}
  position: relative;
  flex: 0 0 100%;
  scroll-snap-align: start;
  scroll-snap-stop: always;

  a { display: block; height: 100%; }
  a:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: -3px; }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

/** Space held while the slides load, so the page doesn't jump. */
export const Placeholder = styled.div`
  ${frame}
  width: 100%;
  max-width: 1920px;
  margin: 0 auto;
  background: ${({ theme }) => theme.colors.surfaceContainer};
`;

const roundButton = css`
  display: grid;
  place-items: center;
  border: none;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface}E6;
  color: ${({ theme }) => theme.colors.text};
  box-shadow: ${({ theme }) => theme.shadow.md};
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast}, transform ${({ theme }) => theme.transition.fast};

  &:hover { background: ${({ theme }) => theme.colors.surface}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Arrow = styled.button<{ $side: 'left' | 'right' }>`
  ${roundButton}
  position: absolute;
  top: 50%;
  ${({ $side, theme }) => ($side === 'left' ? `left: ${theme.space.lg};` : `right: ${theme.space.lg};`)}
  width: 48px;
  height: 48px;
  transform: translateY(-50%);

  &:active { transform: translateY(-50%) scale(0.95); }

  /* Phones swipe instead. */
  ${media.sm} { display: none; }
`;

export const Controls = styled.div`
  position: absolute;
  left: 50%;
  bottom: ${({ theme }) => theme.space.md};
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: 6px ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface}CC;
  box-shadow: ${({ theme }) => theme.shadow.sm};

  ${media.sm} { bottom: ${({ theme }) => theme.space.sm}; }
`;

/** Dot with a 32px tap area; the visible dot is drawn inside. */
export const Dot = styled.button`
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;

  &::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.outline};
    transition: width ${({ theme }) => theme.transition.base}, background ${({ theme }) => theme.transition.base};
  }
  &[aria-current='true']::before { width: 22px; background: ${({ theme }) => theme.colors.primary}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; border-radius: ${({ theme }) => theme.radius.pill}; }

  @media (prefers-reduced-motion: reduce) { &::before { transition: none; } }
`;

export const PauseButton = styled.button`
  ${roundButton}
  width: 28px;
  height: 28px;
  box-shadow: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.textSecondary};

  &:hover { color: ${({ theme }) => theme.colors.primary}; }
`;
