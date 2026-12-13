import styled, { keyframes } from 'styled-components';
import { media, textStyle } from '@/theme';

/** Height of the banner; GlobalStyles keeps this much room (plus a gap) under the page. */
export const CART_BAR_HEIGHT = 60;

const rise = keyframes`
  from { transform: translateY(16px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

export const Bar = styled.div`
  display: none;

  ${media.sm} {
    position: fixed;
    left: ${({ theme }) => theme.space.xs};
    right: ${({ theme }) => theme.space.xs};
    bottom: calc(var(--bottom-nav-space, env(safe-area-inset-bottom, 0px)) + ${({ theme }) => theme.space.xs});
    z-index: ${({ theme }) => theme.zIndex.header};
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.xs};
    height: ${CART_BAR_HEIGHT}px;
    padding: 6px 6px 6px ${({ theme }) => theme.space.sm};
    border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
    animation: ${rise} 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  @media (prefers-reduced-motion: reduce) { animation: none; }
  @media print { display: none; }
`;

/** "Add ₹120 more for FREE delivery" over a thin progress bar. */
export const Delivery = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;

  > span {
    ${textStyle('labelMd')}
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: 4px;
    color: ${({ theme }) => theme.colors.text};
    font-weight: 500;
    letter-spacing: 0;
  }
  strong { font-weight: 700; }
  b { font-weight: 800; color: ${({ theme }) => theme.colors.success}; }
  svg { color: ${({ theme }) => theme.colors.success}; }
`;

export const Progress = styled.span`
  display: block;
  height: 4px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surfaceContainerHigh};
  overflow: hidden;

  span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: ${({ theme }) => theme.colors.success};
    transition: width 400ms ease;
  }
`;

/** Green "photo · View cart / 3 items ›" button. */
export const Go = styled.button`
  flex-shrink: 0;
  height: 100%;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: 0 ${({ theme }) => theme.space.xs} 0 6px;
  border: 0;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:active { background: ${({ theme }) => theme.colors.primaryHover}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Thumb = styled.span`
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.primary};
  overflow: hidden;

  img { width: 100%; height: 100%; object-fit: cover; }
`;

export const GoText = styled.span`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.1;

  strong { ${textStyle('labelLg')} font-weight: 700; }
  small { ${textStyle('labelSm')} letter-spacing: 0.02em; opacity: 0.9; }
`;
