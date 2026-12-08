import styled from 'styled-components';
import { textStyle } from '@/theme';

/** Full screen: the tour has its own top bar instead of the site header. */
export const Page = styled.main`
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #1d241f;
  overscroll-behavior: none;
`;

/** Where you drag to look around. */
export const Stage = styled.div`
  position: absolute;
  inset: 0;
  touch-action: none;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;

  &:active { cursor: grabbing; }
  canvas { display: block; }
`;

/** A soft white-out while moving between zones. */
export const Fade = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2;
  background: #f6f4ef;
  opacity: 0;
  pointer-events: none;
  transition: opacity 260ms ease;

  &[data-on='true'] { opacity: 1; }
  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const Overlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 4;
  display: grid;
  place-items: center;
  align-content: center;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  background: #f6f4ef;
  text-align: center;
  transition: opacity 500ms ease;

  &[data-hidden='true'] { opacity: 0; pointer-events: none; }
  p { ${textStyle('bodyLg')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Progress = styled.div`
  width: min(260px, 70vw);
  height: 4px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.outlineVariant};
  overflow: hidden;

  &::after {
    content: '';
    display: block;
    height: 100%;
    width: 40%;
    border-radius: inherit;
    background: ${({ theme }) => theme.colors.primary};
    animation: vs-load 1.2s ease-in-out infinite;
  }
  @keyframes vs-load { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
  @media (prefers-reduced-motion: reduce) { &::after { animation: none; width: 100%; opacity: 0.5; } }
`;
