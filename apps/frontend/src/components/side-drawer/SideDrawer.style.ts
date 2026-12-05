import styled from 'styled-components';
import { media, textStyle } from '@/theme';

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

/** Slides in from the right; full width on small phones. */
export const Panel = styled.div<{ $open: boolean; $width: number }>`
  position: absolute;
  inset: 0 0 0 auto;
  width: min(100vw, ${({ $width }) => $width}px);
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.lg};
  transform: translateX(${({ $open }) => ($open ? '0' : '100%')});
  transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1);
  outline: none;

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const Head = styled.div<{ $centered: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: ${({ $centered }) => ($centered ? 'center' : 'space-between')};
  min-height: 64px;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  text-align: ${({ $centered }) => ($centered ? 'center' : 'left')};

  h2 { ${textStyle('titleLg')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  p { ${textStyle('bodySm')} margin: 2px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  > button { ${({ $centered }) => ($centered ? 'position: absolute; right: 12px; top: 50%; transform: translateY(-50%);' : '')} }
`;

export const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
`;

export const Foot = styled.div`
  padding: ${({ theme }) => theme.space.md};
  padding-bottom: max(${({ theme }) => theme.space.md}, env(safe-area-inset-bottom));
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  background: ${({ theme }) => theme.colors.surface};

  ${media.sm} { padding-left: ${({ theme }) => theme.space.sm}; padding-right: ${({ theme }) => theme.space.sm}; }
`;
