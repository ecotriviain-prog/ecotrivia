import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Card = styled.header`
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.xl};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background:
    radial-gradient(90% 160% at 100% 50%, ${({ theme }) => theme.colors.primaryContainer} 0%, transparent 60%),
    ${({ theme }) => theme.colors.surfaceContainer};
  overflow: hidden;

  ${media.md} { grid-template-columns: auto minmax(0, 1fr); }
  ${media.sm} { gap: ${({ theme }) => theme.space.md}; padding: ${({ theme }) => theme.space.md}; }
`;

export const Avatar = styled.span`
  ${textStyle('headlineLg')}
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.primaryStrong};
  color: ${({ theme }) => theme.colors.onPrimary};
  box-shadow: 0 0 0 5px ${({ theme }) => theme.colors.surface};
  overflow: hidden;
  img { width: 100%; height: 100%; object-fit: cover; }

  ${media.sm} { ${textStyle('headlineSm')} width: 56px; height: 56px; box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.surface}; }
`;

export const Who = styled.div`
  display: grid;
  gap: 4px;
  min-width: 0;

  h1 { ${textStyle('displaySm')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; overflow-wrap: anywhere; }
  p { ${textStyle('bodyLg')} margin: 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }

  ${media.sm} { h1 { ${textStyle('headlineSm')} } p { ${textStyle('bodyMd')} } }
`;

/** Member since and order count, and a real leaf; wide screens only. */
export const Side = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};

  img { width: 92px; height: auto; transform: rotate(-30deg); filter: drop-shadow(0 6px 10px rgba(24, 29, 25, 0.15)); }

  ${media.md} { display: none; }
`;

/** One fact behind a thin divider: an icon, a small label and the value. */
export const Stat = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding-left: ${({ theme }) => theme.space.lg};
  border-left: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  > svg { color: ${({ theme }) => theme.colors.primaryStrong}; }
  > div { display: grid; gap: 2px; }
  strong { ${textStyle('titleMd')} color: ${({ theme }) => theme.colors.primaryStrong}; font-weight: 700; white-space: nowrap; }
  span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; white-space: nowrap; }
`;
