import styled, { css, keyframes } from 'styled-components';
import { media, textStyle } from '@/theme';

/** Height of the bar without the phone's home-indicator area. */
export const BOTTOM_NAV_HEIGHT = 60;

export const Nav = styled.nav`
  display: none;

  ${media.sm} {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: ${({ theme }) => theme.zIndex.header};
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    height: calc(${BOTTOM_NAV_HEIGHT}px + env(safe-area-inset-bottom));
    padding-bottom: env(safe-area-inset-bottom);
    background: ${({ theme }) => theme.colors.surface};
    border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
    box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.05);
  }

  @media print { display: none; }
`;

export const Tab = styled.button<{ $active?: boolean }>`
  ${textStyle('labelSm')}
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 0;
  border: none;
  background: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.06em;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:active { background: ${({ theme }) => theme.colors.surfaceContainer}; }
  &:focus-visible { outline-offset: -3px; }

  ${({ $active, theme }) => $active && css`color: ${theme.colors.primary}; font-weight: 700;`}
  &[aria-current='page'] { color: ${({ theme }) => theme.colors.primary}; font-weight: 700; }
`;

const pop = keyframes`
  0% { transform: scale(0.6); }
  60% { transform: scale(1.15); }
  100% { transform: scale(1); }
`;

export const Count = styled.span`
  ${textStyle('labelSm')}
  position: absolute;
  top: 6px;
  left: calc(50% + 6px);
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.tertiary};
  color: ${({ theme }) => theme.colors.onTertiary};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0;
  animation: ${pop} 300ms ease;

  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
