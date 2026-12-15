import styled from 'styled-components';
import { media } from '@/theme';

/** Bottom-left thumb pad: a frosted ring with a knob you drag. */
export const Base = styled.div`
  position: absolute;
  left: max(20px, env(safe-area-inset-left));
  bottom: max(28px, env(safe-area-inset-bottom));
  z-index: 3;
  width: 128px;
  height: 128px;
  border-radius: 50%;
  background: rgba(20, 28, 23, 0.28);
  border: 2px solid rgba(255, 255, 255, 0.55);
  backdrop-filter: blur(6px);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;

  /* Sideways phone: a little smaller and lower, so more of the store shows */
  ${media.phoneLandscape} {
    left: max(16px, env(safe-area-inset-left));
    bottom: max(16px, env(safe-area-inset-bottom));
    width: 112px;
    height: 112px;
  }
`;

export const Knob = styled.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: 56px;
  height: 56px;
  margin: -28px 0 0 -28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
  will-change: transform;
`;
