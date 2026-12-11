import { Link } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

type Tone = { $tone: 'band' | 'light' };

/** Band: sits straight under the hero (or the promise bar). Light: the first row on the phone home page. */
export const Band = styled.nav<Tone>`
  background: ${({ theme }) => theme.colors.primaryStrong};
  padding: ${({ theme }) => theme.space.lg} 0;

  ${media.sm} {
    padding: ${({ theme }) => theme.space.md} 0;
  }

  ${({ $tone, theme }) => $tone === 'light' && css`
    && {
      background: ${theme.colors.background};
      padding: ${theme.space.sm} 0 ${theme.space.md};
    }
    ul { gap: ${theme.space.sm}; }
  `}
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

export const Tile = styled(Link)<Tone>`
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

  ${({ $tone, theme }) => $tone === 'light' && css`
    && {
      ${textStyle('labelMd')}
      width: 68px;
      gap: ${theme.space.xxs};
      color: ${theme.colors.text};
    }
    &&[aria-current='page'] span:last-child { font-weight: 700; color: ${theme.colors.primary}; }
  `}
`;

/** The round picture: a photo with a white ring, or the category's emoji when it has no photo. */
export const Circle = styled.span<Tone>`
  width: 96px;
  height: 96px;
  display: grid;
  place-items: center;
  overflow: hidden;
  font-size: 2.6rem;
  border: 3px solid ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.md};
  transition: transform ${({ theme }) => theme.transition.base}, border-color ${({ theme }) => theme.transition.base};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 400ms ease;
  }

  a:hover &, a:focus-visible & {
    transform: translateY(-3px);
    border-color: ${({ theme }) => theme.colors.secondary};
  }
  a:hover & img, a:focus-visible & img { transform: scale(1.08); }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    img { transition: none; }
    a:hover &, a:focus-visible & { transform: none; }
    a:hover & img, a:focus-visible & img { transform: none; }
  }

  ${media.sm} {
    width: 68px;
    height: 68px;
    font-size: 1.9rem;
    border-width: 2px;
  }

  /* Light: a thin green ring instead of the white one, no shadow. */
  ${({ $tone, theme }) => $tone === 'light' && css`
    && {
      width: 64px;
      height: 64px;
      font-size: 1.8rem;
      border: 2px solid ${theme.colors.primaryContainer};
      box-shadow: none;
    }
    /* The category being looked at. */
    a[aria-current='page'] && { border-color: ${theme.colors.primary}; border-width: 3px; }
  `}
`;
