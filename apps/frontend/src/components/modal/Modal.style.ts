import styled, { css, keyframes } from 'styled-components';
import { media } from '@/theme';
import type { ModalSize } from './Modal';

const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const rise = keyframes`
  from { opacity: 0; transform: translateY(16px) scale(0.98); }
  to   { opacity: 1; transform: none; }
`;

export const Backdrop = styled.div<{ $variant: 'dim' | 'brand' }>`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.overlay};
  display: grid;
  place-items: center;
  padding: ${({ theme }) => theme.space.lg};
  overflow-y: auto;
  animation: ${fadeIn} 180ms ease;

  ${({ theme, $variant }) =>
    $variant === 'brand'
      ? css`
          background:
            radial-gradient(circle at 15% 20%, ${theme.palette.primary[40]}66 0, transparent 45%),
            radial-gradient(circle at 85% 80%, ${theme.palette.tertiary[60]}55 0, transparent 40%),
            ${theme.palette.primary[10]};
        `
      : css`
          background: ${theme.palette.primary[10]}99;
          backdrop-filter: blur(6px);
        `}

  ${media.sm} { padding: ${({ theme }) => theme.space.sm}; align-items: end; }

  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const WIDTH: Record<ModalSize, string> = { sm: '440px', md: '520px', lg: '880px' };

export const Panel = styled.div<{ $size: ModalSize }>`
  position: relative;
  width: 100%;
  max-width: ${({ $size }) => WIDTH[$size]};
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.lg};
  overflow: hidden;
  animation: ${rise} 240ms cubic-bezier(0.2, 0.8, 0.2, 1);

  &:focus { outline: none; }

  ${media.sm} {
    border-radius: ${({ theme }) => theme.radius.lg} ${({ theme }) => theme.radius.lg} 0 0;
    max-height: calc(100vh - 24px);
    overflow-y: auto;
  }

  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

export const CloseSlot = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.space.sm};
  right: ${({ theme }) => theme.space.sm};
  z-index: 1;
`;
