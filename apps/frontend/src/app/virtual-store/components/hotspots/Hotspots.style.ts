import styled, { keyframes } from 'styled-components';
import { textStyle } from '@/theme';

/** Every marker sits at the top-left corner and is moved by the panorama (translate3d). */
export const Layer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;
`;

export const Pin = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  visibility: hidden;
  will-change: transform;
`;

/** Centres the marker on its point. */
export const Anchor = styled.div`
  transform: translate(-50%, -50%);
  pointer-events: auto;
`;

const breathe = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.9; }
  50% { transform: scale(1.08); opacity: 1; }
`;

/** Floor arrow: a white ring with a double chevron, its destination underneath. */
export const Arrow = styled.button`
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  color: #fff;

  > span:first-child {
    width: 64px;
    height: 64px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    border: 3px solid rgba(255, 255, 255, 0.95);
    background: rgba(20, 30, 24, 0.28);
    backdrop-filter: blur(4px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
    animation: ${breathe} 2.4s ease-in-out infinite;
    transition: background 160ms ease;
  }
  > span:last-child {
    ${textStyle('labelMd')}
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(20, 30, 24, 0.62);
    white-space: nowrap;
  }
  &:hover > span:first-child, &:focus-visible > span:first-child { background: ${({ theme }) => theme.colors.primary}; }
  &:focus-visible { outline: none; }
  @media (prefers-reduced-motion: reduce) { > span:first-child { animation: none; } }
`;

const glint = keyframes`
  0%, 100% { box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.0), 0 0 0 0 rgba(168, 217, 120, 0); }
  50% { box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.55), 0 0 18px 4px rgba(168, 217, 120, 0.45); }
`;

/** Invisible button exactly over a sign in the picture; it lights up so you know it's tappable. */
export const SignButton = styled.button`
  width: var(--pw, 120px);
  height: var(--ph, 40px);
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
  animation: ${glint} 3s ease-in-out infinite;
  transition: background 160ms ease;

  &:hover, &:focus-visible {
    animation: none;
    background: rgba(255, 255, 255, 0.14);
    box-shadow: 0 0 0 3px #fff, 0 0 24px 6px rgba(168, 217, 120, 0.6);
    outline: none;
  }
  @media (prefers-reduced-motion: reduce) { animation: none; box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.5); }
`;

/** One of your products on display: photo, name, price — sized with the picture as you zoom. */
export const Card = styled.button`
  width: clamp(70px, var(--pw, 90px), 140px);
  display: grid;
  padding: 4px;
  border: 0;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  text-align: left;
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease;

  &:hover, &:focus-visible {
    transform: translateY(-3px) scale(1.04);
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
    outline: none;
  }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.secondary}; outline-offset: 2px; }

  > div:first-child { aspect-ratio: 1; border-radius: 7px; overflow: hidden; background: ${({ theme }) => theme.colors.surfaceContainer}; }
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
`;

export const CardText = styled.span`
  display: grid;
  padding: 4px 2px 1px;
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  line-height: 1.25;
  color: ${({ theme }) => theme.colors.text};

  > span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  strong { font-size: 12px; color: ${({ theme }) => theme.colors.primary}; }
`;
