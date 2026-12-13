import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Backdrop = styled.div<{ $open: boolean }>`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.overlay};
  background: rgba(10, 20, 14, 0.45);
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  transition: opacity 240ms ease, visibility 0s linear ${({ $open }) => ($open ? '0s' : '240ms')};

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

/** Rises from the bottom edge; never taller than most of the screen. */
export const Panel = styled.div<{ $open: boolean }>`
  position: absolute;
  inset: auto 0 0 0;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radius.lg} ${({ theme }) => theme.radius.lg} 0 0;
  box-shadow: ${({ theme }) => theme.shadow.lg};
  padding-bottom: env(safe-area-inset-bottom);
  transform: translateY(${({ $open }) => ($open ? '0' : '100%')});
  transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1);
  outline: none;

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

/** The little bar at the top that says "this is a sheet". */
export const Grip = styled.span`
  align-self: center;
  width: 40px;
  height: 4px;
  margin-top: ${({ theme }) => theme.space.xs};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.outlineVariant};
`;

export const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.space.xxs} ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.xxs} ${({ theme }) => theme.space.md};
  gap: ${({ theme }) => theme.space.xs};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  h2 { ${textStyle('titleLg')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
`;

export const Body = styled.div`
  overflow-y: auto;
  overscroll-behavior: contain;
`;

export const Foot = styled.div`
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  background: ${({ theme }) => theme.colors.surface};
`;
