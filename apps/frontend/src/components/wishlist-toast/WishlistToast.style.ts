import styled, { keyframes } from 'styled-components';
import { media, textStyle } from '@/theme';

const rise = keyframes`
  from { opacity: 0; transform: translate(-50%, 12px); }
  to { opacity: 1; transform: translate(-50%, 0); }
`;

/** Dark pill near the bottom; above the tab bar and cart banner on phones. */
export const Toast = styled.div<{ $kind: 'saved' | 'removed' | 'error' }>`
  ${textStyle('bodyMd')}
  position: fixed;
  left: 50%;
  bottom: 28px;
  z-index: ${({ theme }) => theme.zIndex.overlay + 5};
  display: flex;
  align-items: center;
  gap: 10px;
  width: max-content;
  max-width: min(520px, calc(100vw - 24px));
  padding: 10px 10px 10px 16px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $kind }) => ($kind === 'error' ? theme.colors.error : theme.colors.inverseSurface)};
  color: ${({ theme }) => theme.colors.onInverseSurface};
  border: 1px solid ${({ theme }) => theme.colors.outlineStrong};
  box-shadow: ${({ theme }) => theme.shadow.lg};
  transform: translateX(-50%);
  animation: ${rise} 200ms ease;

  > svg { flex-shrink: 0; color: ${({ theme, $kind }) => ($kind === 'saved' ? theme.colors.errorContainer : 'currentColor')}; }
  > span { min-width: 0; }
  a {
    ${textStyle('labelLg')}
    flex-shrink: 0;
    padding: 4px 10px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primaryContainer};
    color: ${({ theme }) => theme.colors.onPrimaryContainer};
    font-weight: 700;
    text-decoration: none;
  }

  ${media.md} { bottom: calc(150px + env(safe-area-inset-bottom)); }
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

export const Close = styled.button`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  cursor: pointer;
  &:hover { background: rgba(255, 255, 255, 0.12); }
`;
