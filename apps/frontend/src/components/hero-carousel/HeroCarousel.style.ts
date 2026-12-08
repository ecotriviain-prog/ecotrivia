import styled, { css, keyframes } from 'styled-components';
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

/** Frosted glass: readable over light and dark banners alike without hiding much of the picture. */
const glass = css`
  background: ${({ theme }) => theme.colors.surface}B3;
  backdrop-filter: blur(10px) saturate(1.4);
  -webkit-backdrop-filter: blur(10px) saturate(1.4);
  box-shadow: ${({ theme }) => theme.shadow.sm};
`;

/**
 * Previous / next. Hidden until the pointer is over the banner (or a key reaches them), so they
 * don't sit on the banner's own words; phones swipe instead.
 */
export const Arrow = styled.button<{ $side: 'left' | 'right' }>`
  ${glass}
  position: absolute;
  top: 50%;
  ${({ $side, theme }) => ($side === 'left' ? `left: ${theme.space.md};` : `right: ${theme.space.md};`)}
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: ${({ theme }) => theme.radius.pill};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  opacity: 0;
  transform: translate(${({ $side }) => ($side === 'left' ? '-8px' : '8px')}, -50%);
  transition: opacity ${({ theme }) => theme.transition.base}, transform ${({ theme }) => theme.transition.base}, background ${({ theme }) => theme.transition.fast};

  ${Section}:hover &, &:focus-visible {
    opacity: 1;
    transform: translate(0, -50%);
  }
  &:hover { background: ${({ theme }) => theme.colors.surface}; }
  &:active { transform: translate(0, -50%) scale(0.94); }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    transform: translate(0, -50%);
  }
  /* Touch screens and phones swipe instead. */
  @media (hover: none) { display: none; }
  ${media.sm} { display: none; }
`;

/** Pause + one pill per slide, small and frosted, at the bottom centre. */
export const Controls = styled.div`
  ${glass}
  position: absolute;
  left: 50%;
  bottom: ${({ theme }) => theme.space.sm};
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0 ${({ theme }) => theme.space.xxs};
  border-radius: ${({ theme }) => theme.radius.pill};

  ${media.sm} { bottom: ${({ theme }) => theme.space.xs}; }
`;

const fill = keyframes`
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
`;

/** A 24px tap area holding the visible pill. */
export const Dot = styled.button`
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;

  &[aria-current='true'] { width: 34px; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; border-radius: ${({ theme }) => theme.radius.pill}; }
`;

/** The visible dot; the current one stretches into a track that fills until the next banner. */
export const Pip = styled.span<{ $current: boolean }>`
  position: relative;
  overflow: hidden;
  width: ${({ $current }) => ($current ? '26px' : '7px')};
  height: 7px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $current }) => ($current ? theme.colors.outline : theme.colors.outlineStrong)};
  transition: width ${({ theme }) => theme.transition.base}, background ${({ theme }) => theme.transition.base};

  ${Dot}:hover & { background: ${({ theme, $current }) => ($current ? theme.colors.outline : theme.colors.textSecondary)}; }

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

/** Progress across the current pill: runs for one autoplay interval, holds while paused, full when stopped. */
export const Progress = styled.span<{ $ms: number; $state: 'running' | 'held' | 'off' }>`
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: ${({ theme }) => theme.colors.primary};
  transform-origin: left;
  ${({ $state, $ms }) => ($state === 'off'
    ? css`transform: none;`
    : css`
      animation: ${fill} ${$ms}ms linear forwards;
      animation-play-state: ${$state === 'running' ? 'running' : 'paused'};
    `)}

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transform: none;
  }
`;

export const PauseButton = styled.button`
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: transparent;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;

  &:hover { color: ${({ theme }) => theme.colors.primary}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; }
`;
