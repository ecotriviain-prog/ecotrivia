import { createGlobalStyle } from 'styled-components';
import { media } from './tokens';
import { textStyle } from './typography';

export const GlobalStyles = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }

  body {
    ${textStyle('bodyMd')}
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
    /* The browser's normal rendering: 'antialiased' made body text thin and faint on Macs. */
    text-rendering: optimizeLegibility;
  }

  h1, h2, h3, h4, h5, h6 { margin: 0; font-family: ${({ theme }) => theme.fonts.headline}; font-weight: 500; }
  p { margin: 0; }
  a { color: inherit; text-decoration: none; }
  img, svg { display: block; max-width: 100%; }
  button, input, select, textarea { font: inherit; color: inherit; }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }

  /* Read by screen readers, not shown. */
  .visually-hidden {
    position: absolute !important;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  ::selection {
    background: ${({ theme }) => theme.colors.primaryContainer};
    color: ${({ theme }) => theme.colors.onPrimaryContainer};
  }

  /* Phones: room kept free under fixed buttons and the page end while the bottom tab bar shows (BottomNav). */
  ${media.sm} {
    html[data-bottom-nav] { --bottom-nav-space: calc(60px + env(safe-area-inset-bottom)); }
    /* The floating cart banner (CartBar): its height and the gap under it. */
    html[data-cart-bar] { --cart-bar-space: 68px; }
  }
`;
