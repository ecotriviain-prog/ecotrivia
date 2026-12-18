import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Section = styled.section`
  padding: ${({ theme }) => theme.space.xxl} 0;
`;

export const Head = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};
  margin-bottom: ${({ theme }) => theme.space.xl};

  h2 { ${textStyle('headlineMd')} margin: 0; }
  a { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.primary}; white-space: nowrap; }
  a:hover { text-decoration: underline; }
`;

/** Up to three across; on phones a row to swipe, the next card peeking in. */
export const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: ${({ theme }) => theme.space.xl};
  margin: 0;
  padding: 0;
  list-style: none;

  ${media.sm} {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: ${({ children }) => (Array.isArray(children) && children.length === 1 ? '100%' : '78%')};
    gap: ${({ theme }) => theme.space.md};
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
    > li { scroll-snap-align: start; min-width: 0; }
  }
`;
