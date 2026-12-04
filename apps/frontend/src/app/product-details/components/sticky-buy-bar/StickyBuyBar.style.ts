import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Height kept free at the bottom of the page while the bar shows. */
export const STICKY_BAR_SPACE = 88;

export const Bar = styled.div<{ $shown: boolean }>`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: ${({ theme }) => theme.zIndex.header};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: 0 -6px 20px rgba(0, 0, 0, 0.08);
  transform: translateY(${({ $shown }) => ($shown ? '0' : '110%')});
  transition: transform ${({ theme }) => theme.transition.base};

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const Inner = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  max-width: ${({ theme }) => theme.layout.maxWidth};
  margin: 0 auto;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg};
  padding-bottom: max(${({ theme }) => theme.space.sm}, env(safe-area-inset-bottom));

  > button { flex-shrink: 0; }
  ${media.sm} { padding-left: ${({ theme }) => theme.space.md}; padding-right: ${({ theme }) => theme.space.md}; gap: ${({ theme }) => theme.space.sm}; }
`;

export const Summary = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  flex: 1;
  min-width: 0;

  > :first-child {
    flex-shrink: 0;
    width: 56px;
    height: 56px;
    border-radius: ${({ theme }) => theme.radius.sm};
    overflow: hidden;
  }
  > div { min-width: 0; }
  ${media.sm} { > :first-child { display: none; } }
`;

export const Name = styled.p`
  ${textStyle('titleSm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Choices = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.xs};
  min-width: 0;

  select {
    ${textStyle('bodySm')}
    max-width: 150px;
    min-height: 40px;
    padding: 0 ${({ theme }) => theme.space.sm};
    border: 1px solid ${({ theme }) => theme.colors.outline};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    cursor: pointer;
  }
  select:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  ${media.md} { display: none; }
`;
