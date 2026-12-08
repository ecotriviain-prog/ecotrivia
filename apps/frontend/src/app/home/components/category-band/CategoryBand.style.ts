import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Sits straight under the hero (or the promise bar): one stacked block at the top of the page. */
export const Band = styled.nav`
  background: ${({ theme }) => theme.colors.primaryStrong};
  padding: ${({ theme }) => theme.space.lg} 0;

  ${media.sm} {
    padding: ${({ theme }) => theme.space.md} 0;
  }
`;

export const List = styled.ul`
  list-style: none;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.layout.gutter};
  max-width: ${({ theme }) => theme.layout.maxWidth};
  display: flex;
  justify-content: center;
  gap: ${({ theme }) => theme.space.lg};
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }

  ${media.md} {
    justify-content: flex-start;
    gap: ${({ theme }) => theme.space.md};
    padding: 0 ${({ theme }) => theme.space.md};
  }
`;

export const Tile = styled(Link)`
  ${textStyle('titleMd')}
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  width: 112px;
  color: ${({ theme }) => theme.colors.onPrimary};
  text-align: center;
  text-decoration: none;

  &:hover span:last-child {
    text-decoration: underline;
  }

  ${media.sm} {
    ${textStyle('labelMd')}
    width: 76px;
  }
`;

export const Circle = styled.span`
  width: 96px;
  height: 96px;
  display: grid;
  place-items: center;
  font-size: 2.6rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface};
  transition: transform ${({ theme }) => theme.transition.fast};

  a:hover & {
    transform: translateY(-3px);
  }

  ${media.sm} {
    width: 68px;
    height: 68px;
    font-size: 1.9rem;
  }
`;
