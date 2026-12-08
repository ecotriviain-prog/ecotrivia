import styled, { css, keyframes } from 'styled-components';

/** Quick at first, then slowing: it never looks finished until the page arrives. */
const grow = keyframes`
  from { transform: scaleX(0); }
  to { transform: scaleX(0.85); }
`;

export const Bar = styled.div<{ $active: boolean }>`
  position: fixed;
  inset: 0 0 auto;
  z-index: ${({ theme }) => theme.zIndex.overlay + 1};
  height: 3px;
  /* Warm accent: stands out on the dark announcement strip and the light header alike. */
  background: ${({ theme }) => theme.colors.tertiary};
  transform-origin: left;
  pointer-events: none;
  opacity: ${({ $active }) => ($active ? 1 : 0)};
  transform: scaleX(${({ $active }) => ($active ? 0.85 : 1)});
  transition: opacity 300ms ease 150ms, transform 200ms ease;
  ${({ $active }) => $active && css`
    animation: ${grow} 2.5s cubic-bezier(0.1, 0.7, 0.3, 1);
    transition: none;
  `}

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transform: none;
  }
`;
