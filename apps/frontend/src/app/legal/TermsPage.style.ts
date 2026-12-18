import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Twelve numbered cards, two to a row (one on phones); cards in a row share its height. */
export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.lg};

  ${media.md} { grid-template-columns: minmax(0, 1fr); gap: ${({ theme }) => theme.space.md}; }
`;

export const Card = styled.section`
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.md};
  align-items: start;
  padding: ${({ theme }) => theme.space.lg};
  padding-right: ${({ theme }) => theme.space.xxl};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  h2 { margin: ${({ theme }) => theme.space.xs} 0 ${({ theme }) => theme.space.sm}; }

  ${media.sm} {
    grid-template-columns: minmax(0, 1fr);
    gap: ${({ theme }) => theme.space.xs};
    padding: ${({ theme }) => theme.space.md};
    padding-right: ${({ theme }) => theme.space.xl};
    h2 { margin-top: 0; }
  }
`;

/** A real leaf photo tucked into the card's top-right corner (decoration only). */
export const Leaf = styled.img`
  position: absolute;
  top: -6px;
  right: -14px;
  width: 64px;
  height: auto;
  opacity: 0.45;
  transform: rotate(28deg);
  pointer-events: none;

  ${media.sm} { width: 48px; }
`;

/** Points with a small green leaf for a bullet. */
export const Points = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  list-style: none;

  && li {
    display: grid;
    grid-template-columns: 16px minmax(0, 1fr);
    gap: ${({ theme }) => theme.space.xs};
    ${textStyle('bodySm')}
  }
  li > svg { margin-top: 3px; color: ${({ theme }) => theme.colors.primary}; }
`;
