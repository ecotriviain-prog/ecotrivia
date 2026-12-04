import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** The green band: white cards joined by + and =, the total last. */
export const Box = styled.section`
  margin: ${({ theme }) => theme.space.xl} 0;
  padding: ${({ theme }) => theme.space.xl};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.primary};

  ${media.sm} { padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md}; }
`;

export const Title = styled.h2`
  ${textStyle('headlineMd')}
  margin: 0 0 ${({ theme }) => theme.space.lg};
  text-align: center;
  color: ${({ theme }) => theme.colors.onPrimary};

  ${media.sm} { ${textStyle('headlineSm')} }
`;

export const Row = styled.div`
  display: flex;
  justify-content: center;
  align-items: stretch;
  gap: ${({ theme }) => theme.space.md};
  min-width: 0;

  ${media.md} { flex-wrap: wrap; }
  ${media.sm} { flex-direction: column; gap: ${({ theme }) => theme.space.xs}; }
`;

export const Items = styled.div`
  display: flex;
  justify-content: center;
  align-items: stretch;
  gap: ${({ theme }) => theme.space.md};
  min-width: 0;
  flex: 0 1 auto;

  ${media.md} { flex: 1 1 100%; }
  ${media.sm} { flex-direction: column; gap: ${({ theme }) => theme.space.xs}; }
`;

const Sign = styled.span`
  ${textStyle('titleMd')}
  flex-shrink: 0;
  align-self: center;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 700;
`;

export const Plus = styled(Sign)`
  ${media.sm} { width: 24px; height: 24px; }
`;

export const Equals = styled(Sign)`
  ${media.md} { display: none; }
`;

export const Item = styled.div<{ $off: boolean }>`
  position: relative;
  flex: 0 1 200px;
  display: grid;
  grid-template-rows: auto 1fr;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 0;
  padding: ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  opacity: ${({ $off }) => ($off ? 0.6 : 1)};
  transition: opacity ${({ theme }) => theme.transition.base};

  > div:last-child {
    display: grid;
    gap: 2px;
    align-content: start;
    min-width: 0;
  }
  strong {
    ${textStyle('labelLg')}
    color: ${({ theme }) => theme.colors.text};
    overflow-wrap: anywhere;
    a { color: inherit; text-decoration: none; }
    a:hover { text-decoration: underline; }
    em { font-style: normal; color: ${({ theme }) => theme.colors.textSecondary}; }
  }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  small[data-out] { color: ${({ theme }) => theme.colors.error}; }

  ${media.sm} {
    flex: none;
    grid-template-rows: none;
    grid-template-columns: 72px minmax(0, 1fr);
    align-items: center;
    padding-right: 52px;
  }
`;

export const Pic = styled.div`
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  a { display: block; height: 100%; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; }
`;

export const Check = styled.label`
  position: absolute;
  top: ${({ theme }) => theme.space.sm};
  right: ${({ theme }) => theme.space.sm};
  z-index: 1;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface};
  cursor: pointer;

  input {
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: ${({ theme }) => theme.colors.primary};
    cursor: inherit;
  }
  input:disabled { cursor: not-allowed; }

  ${media.sm} { top: 50%; transform: translateY(-50%); }
`;

export const Summary = styled.div`
  flex: 0 1 260px;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  text-align: center;

  > p { ${textStyle('titleMd')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  button { margin-top: ${({ theme }) => theme.space.xs}; width: 100%; }

  ${media.md} { flex: 1 1 100%; }
  ${media.sm} { margin-top: ${({ theme }) => theme.space.sm}; padding: ${({ theme }) => theme.space.md}; }
`;

export const Total = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: baseline;
  gap: ${({ theme }) => theme.space.xs};

  strong { ${textStyle('headlineSm')} color: ${({ theme }) => theme.colors.text}; }
  s { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textMuted}; }
  span {
    ${textStyle('labelMd')}
    padding: 2px 8px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primaryContainer};
    color: ${({ theme }) => theme.colors.onPrimaryContainer};
  }
`;

export const Notice = styled.p`
  ${textStyle('bodySm')}
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 4px;
  margin: 0;
  color: ${({ theme }) => theme.colors.success};
  a { color: ${({ theme }) => theme.colors.primary}; font-weight: 600; }
`;
