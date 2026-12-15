import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/**
 * A card on the right on wide screens; a sheet from the bottom on phones.
 * $beside: a product list (the glass panel) is already on the right, so stand just left of it.
 */
export const Panel = styled.aside<{ $beside?: boolean }>`
  position: absolute;
  z-index: 4;
  top: 76px;
  right: ${({ theme, $beside }) => ($beside ? `calc(min(480px, 44vw) + ${theme.space.md} + ${theme.space.sm})` : theme.space.md)};
  width: min(360px, calc(100% - 32px));
  max-height: calc(100% - 160px);
  overflow-y: auto;
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(16px);
  box-shadow: 0 12px 40px rgba(30, 40, 32, 0.25);
  animation: vs-panel-in 260ms cubic-bezier(0.2, 0.7, 0.2, 1) both;

  @keyframes vs-panel-in { from { opacity: 0; transform: translateX(16px); } }
  @media (prefers-reduced-motion: reduce) { animation: none; }

  ${media.sm} {
    top: auto;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    max-height: 72%;
    border-radius: ${({ theme }) => theme.radius.lg} ${({ theme }) => theme.radius.lg} 0 0;
    grid-template-columns: 112px minmax(0, 1fr);
    align-items: start;
    @keyframes vs-panel-in { from { opacity: 0; transform: translateY(24px); } }
  }
  /* Sideways phone: a compact card (photo beside the text) left of the product list */
  ${media.phoneLandscape} {
    top: 56px;
    right: ${({ theme, $beside }) => ($beside ? `calc(min(420px, 50vw) + ${theme.space.sm} + ${theme.space.xs} + env(safe-area-inset-right))` : `max(${theme.space.sm}, env(safe-area-inset-right))`)};
    width: min(380px, calc(50vw - 32px));
    max-height: calc(100% - 64px);
    grid-template-columns: 96px minmax(0, 1fr);
    align-items: start;
  }
`;

export const Close = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.space.xs};
  right: ${({ theme }) => theme.space.xs};
  z-index: 1;
`;

export const Photo = styled.div`
  aspect-ratio: 1;
  border-radius: ${({ theme }) => theme.radius.md};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.surfaceContainer};

  img { width: 100%; height: 100%; object-fit: cover; display: block; }
`;

export const Info = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  min-width: 0;

  h2 { ${textStyle('headlineSm')} margin: 0; padding-right: 36px; color: ${({ theme }) => theme.colors.text}; }
  p { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }

  ${media.sm} { h2 { ${textStyle('titleLg')} padding-right: 40px; } }
  ${media.phoneLandscape} { h2 { ${textStyle('titleLg')} padding-right: 40px; } }
`;

export const Actions = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};

  ${media.sm} { grid-column: 1 / -1; grid-template-columns: 1fr 1fr; }
  ${media.phoneLandscape} { grid-column: 1 / -1; grid-template-columns: 1fr 1fr; }
`;

export const Details = styled(Link)`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 44px;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  text-underline-offset: 4px;
`;
