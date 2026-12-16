import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Strip = styled.section`
  position: relative;
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr);
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg} 200px ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.xl};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: linear-gradient(90deg, ${({ theme }) => theme.colors.surfaceContainer}, ${({ theme }) => theme.colors.primaryContainer});
  overflow: hidden;

  img { height: auto; pointer-events: none; filter: drop-shadow(0 6px 10px rgba(24, 29, 25, 0.15)); }
  .lead { width: 72px; transform: rotate(-55deg); }
  .tail { position: absolute; right: -40px; top: -30px; width: 240px; transform: scaleX(-1) rotate(20deg); }

  ${media.lg} { grid-template-columns: auto minmax(0, 1fr); padding-right: ${({ theme }) => theme.space.xl}; .tail { display: none; } }
  ${media.sm} {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md};
    text-align: center;
    .lead { display: none; }
  }
`;

export const Title = styled.p`
  display: grid;
  gap: 2px;
  margin: 0;
  padding-right: ${({ theme }) => theme.space.lg};
  border-right: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  strong { ${textStyle('headlineSm')} font-weight: 600; color: ${({ theme }) => theme.colors.primaryStrong}; }
  span { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; }

  ${media.lg} { border-right: none; padding-right: 0; }
`;

export const Points = styled.ul`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    ${textStyle('labelMd')}
    display: grid;
    justify-items: center;
    gap: 6px;
    text-align: center;
    color: ${({ theme }) => theme.colors.text};
  }
  svg { color: ${({ theme }) => theme.colors.primaryStrong}; }

  ${media.lg} { grid-column: 1 / -1; }
  ${media.sm} { grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: ${({ theme }) => theme.space.md}; width: 100%; }
`;
