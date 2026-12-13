import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Round green button pinned bottom-right; lifts above the product page's buy bar while it shows. */
export const Fab = styled.a`
  position: fixed;
  right: ${({ theme }) => theme.space.lg};
  bottom: calc(${({ theme }) => theme.space.lg} + var(--sticky-bar-space, 0px) + var(--cart-bar-space, 0px) + var(--bottom-nav-space, env(safe-area-inset-bottom, 0px)));
  z-index: ${({ theme }) => theme.zIndex.header};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.xs};
  height: 56px;
  min-width: 56px;
  padding: 0 ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.success};
  color: ${({ theme }) => theme.colors.onPrimary};
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
  transition: bottom ${({ theme }) => theme.transition.base}, transform ${({ theme }) => theme.transition.fast};

  /* The label only appears on wide screens while hovered or focused. */
  span {
    ${textStyle('labelLg')}
    display: none;
    white-space: nowrap;
  }
  &:hover, &:focus-visible { transform: translateY(-2px); }
  &:hover span, &:focus-visible span { display: inline; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 3px; }

  ${media.sm} {
    right: ${({ theme }) => theme.space.md};
    bottom: calc(${({ theme }) => theme.space.md} + var(--sticky-bar-space, 0px) + var(--cart-bar-space, 0px) + var(--bottom-nav-space, env(safe-area-inset-bottom, 0px)));
    height: 52px;
    min-width: 52px;
    padding: 0;
    &:hover span, &:focus-visible span { display: none; }
  }

  @media (prefers-reduced-motion: reduce) { transition: none; }
  @media print { display: none; }
`;
