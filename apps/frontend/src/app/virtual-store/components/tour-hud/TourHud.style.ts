import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

const glass = css`
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(14px) saturate(1.4);
  border: 1px solid rgba(255, 255, 255, 0.7);
  box-shadow: 0 6px 24px rgba(20, 30, 24, 0.2);
`;

export const Top = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  pointer-events: none;

  > * { pointer-events: auto; }
  ${media.sm} { padding: ${({ theme }) => theme.space.sm}; }
  /* Sideways phone: a slimmer bar, kept clear of the notch on either side */
  ${media.phoneLandscape} {
    padding: ${({ theme }) => theme.space.xs} max(${({ theme }) => theme.space.sm}, env(safe-area-inset-right))
      0 max(${({ theme }) => theme.space.sm}, env(safe-area-inset-left));
  }
`;

export const Leave = styled.button`
  ${glass}
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  height: 44px;
  padding: 0 ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.pill};
  color: ${({ theme }) => theme.colors.text};
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;

  &:hover { background: #fff; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  ${media.phoneLandscape} { height: 40px; }
`;

/** "360° Virtual Store · Main hall" */
export const Title = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: rgba(20, 28, 23, 0.62);
  backdrop-filter: blur(10px);
  color: #fff;
  ${textStyle('labelLg')}
  white-space: nowrap;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;

  span { opacity: 0.75; }
  ${media.sm} { span { display: none; } }
  /* Upright phones have room only for Leave and the round buttons; a cut-off "Virtua" helps no one. */
  @media (max-width: 440px) { display: none; }
`;

export const CartPill = styled.div`
  ${glass}
  border-radius: ${({ theme }) => theme.radius.pill};
  padding: 2px;
  flex-shrink: 0;
`;

/** Zoom in / out / full screen, low on the left (clear of signs in the picture). */
export const Zoom = styled.div`
  position: absolute;
  left: ${({ theme }) => theme.space.md};
  bottom: 84px;
  z-index: 3;
  display: grid;
  gap: 6px;

  /* Phones zoom with two fingers; the buttons would only cover the view. */
  ${media.sm} { display: none; }
`;

export const ZoomButton = styled.button`
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  background: rgba(20, 28, 23, 0.62);
  backdrop-filter: blur(10px);
  color: #fff;
  cursor: pointer;

  &:hover { background: ${({ theme }) => theme.colors.primary}; }
  &:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
`;

/** Zone buttons along the bottom; scroll sideways when they don't fit. */
export const Zones = styled.nav`
  ${glass}
  position: absolute;
  left: 50%;
  bottom: ${({ theme }) => theme.space.md};
  z-index: 3;
  transform: translateX(-50%);
  max-width: calc(100% - 24px);
  border-radius: ${({ theme }) => theme.radius.pill};
  padding: 4px;
  display: flex;
  gap: 4px;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar { display: none; }
  ${media.sm} { bottom: ${({ theme }) => theme.space.sm}; }
`;

export const ZoneButton = styled.button<{ $current: boolean }>`
  ${textStyle('labelMd')}
  flex-shrink: 0;
  height: 36px;
  padding: 0 ${({ theme }) => theme.space.md};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ $current, theme }) => ($current ? theme.colors.primary : 'transparent')};
  color: ${({ $current, theme }) => ($current ? theme.colors.onPrimary : theme.colors.text)};
  white-space: nowrap;
  cursor: pointer;

  &:hover { background: ${({ $current, theme }) => ($current ? theme.colors.primary : theme.colors.secondaryContainer)}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: -2px; }
`;

/** How to move. Bottom centre with a keyboard; on touch screens at the top, clear of the joystick and See button. */
export const Hint = styled.p<{ $top?: boolean }>`
  ${textStyle('bodySm')}
  position: absolute;
  left: 50%;
  bottom: 76px;
  z-index: 3;
  transform: translateX(-50%);
  margin: 0;
  width: max-content;
  max-width: calc(100% - 32px);
  padding: 6px 14px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: rgba(20, 28, 23, 0.62);
  backdrop-filter: blur(10px);
  color: #fff;
  text-align: center;
  pointer-events: none;

  ${media.sm} { bottom: 64px; }

  ${({ $top }) => $top && `
    && {
      top: calc(72px + env(safe-area-inset-top));
      bottom: auto;
    }
  `}
  ${media.phoneLandscape} { && { top: 60px; bottom: auto; } }
`;
