import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Card = styled.nav`
  position: absolute;
  top: 76px;
  right: ${({ theme }) => theme.space.md};
  z-index: 3;
  width: 168px;
  padding: 8px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: rgba(20, 28, 23, 0.55);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);

  ${media.sm} { width: 120px; top: 68px; right: ${({ theme }) => theme.space.sm}; }
`;

/** The floor plan: zones as rooms, positioned in a 100 × 100 plan. */
export const Plan = styled.div`
  position: relative;
  aspect-ratio: 1;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 6px;
  background:
    linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px) 0 0 / 12.5% 12.5%,
    linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px) 0 0 / 12.5% 12.5%;
`;

export const Room = styled.button<{ $current: boolean }>`
  position: absolute;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, ${({ $current }) => ($current ? 0.95 : 0.4)});
  border-radius: 4px;
  background: ${({ $current, theme }) => ($current ? theme.colors.secondary : 'rgba(255, 255, 255, 0.1)')};
  cursor: pointer;
  transition: background 160ms ease;

  &:hover { background: rgba(255, 255, 255, 0.28); }
  &:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }

  /* "You are here" */
  ${({ $current }) => $current && `&::after {
    content: '';
    position: absolute;
    left: 50%; top: 50%;
    width: 8px; height: 8px;
    margin: -4px 0 0 -4px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 4px rgba(255,255,255,0.35);
  }`}
`;

export const Caption = styled.p`
  ${textStyle('labelMd')}
  margin: 6px 0 0;
  color: #fff;
  text-align: center;

  ${media.sm} { font-size: 0.6875rem; }
`;
