import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Box = styled.section`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.md};
  margin: ${({ theme }) => theme.space.xl} 0 ${({ theme }) => theme.space.xxl};
  padding: ${({ theme }) => theme.space.xxl} ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  text-align: center;

  h2 { ${textStyle('displaySm')} font-weight: 600; margin: 0; overflow-wrap: anywhere; }
  p { ${textStyle('bodyLg')} margin: 0; max-width: 48ch; color: ${({ theme }) => theme.colors.textOnDark}; }

  ${media.sm} {
    padding: ${({ theme }) => theme.space.xl} ${({ theme }) => theme.space.md};
    h2 { ${textStyle('headlineMd')} }
  }
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${({ theme }) => theme.space.sm};
  max-width: 100%;

  a {
    ${textStyle('labelLg')}
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.xs};
    min-height: 48px;
    max-width: 100%;
    padding: 0 ${({ theme }) => theme.space.lg};
    border: 1.5px solid ${({ theme }) => theme.colors.onPrimary};
    border-radius: ${({ theme }) => theme.radius.pill};
    color: ${({ theme }) => theme.colors.onPrimary};
    text-decoration: none;
    overflow-wrap: anywhere;
  }
  a:hover { background: rgba(255, 255, 255, 0.12); }
  a[data-main] { background: ${({ theme }) => theme.colors.primaryStrong}; border-color: ${({ theme }) => theme.colors.primaryStrong}; }
  a[data-main]:hover { background: ${({ theme }) => theme.colors.primaryHover}; }
  a:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.onPrimary}; outline-offset: 2px; }
  svg { flex-shrink: 0; }
`;

export const Hours = styled.small`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textOnDark};
`;
