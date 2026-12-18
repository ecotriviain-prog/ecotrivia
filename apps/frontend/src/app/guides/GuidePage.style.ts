import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** One readable column (about 70 characters a line). */
export const Article = styled.article`
  max-width: 760px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space.lg} 0 ${({ theme }) => theme.space.xxl};
`;

export const Crumbs = styled.nav`
  ol {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    ${textStyle('labelMd')}
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  li + li::before { content: '›'; color: ${({ theme }) => theme.colors.outlineStrong}; }
  a { color: ${({ theme }) => theme.colors.textSecondary}; }
  a:hover { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
  /* The title is the page's own heading: the trail shows only where it sits. */
  li[aria-current] { display: none; }
`;

export const Header = styled.header`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: ${({ theme }) => theme.space.xl} 0;

  > a {
    ${textStyle('labelLg')}
    justify-self: start;
    color: ${({ theme }) => theme.colors.primary};
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  h1 {
    ${textStyle('displaySm')}
    margin: 0;
    color: ${({ theme }) => theme.colors.text};
    overflow-wrap: anywhere;
  }
  p {
    ${textStyle('bodyLg')}
    margin: 0;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  ${media.sm} { margin: ${({ theme }) => theme.space.lg} 0; }
`;

export const Meta = styled.span`
  ${textStyle('labelMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Cover = styled.div`
  aspect-ratio: 4 / 3;
  overflow: hidden;
  margin-bottom: ${({ theme }) => theme.space.xl};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.secondaryContainer};

  img { display: block; width: 100%; height: 100%; object-fit: cover; }
`;

export const ShopLink = styled(Link)`
  ${textStyle('labelLg')}
  display: inline-block;
  margin-top: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radius.pill};
  color: ${({ theme }) => theme.colors.primary};

  &:hover { background: ${({ theme }) => theme.colors.primary}; color: ${({ theme }) => theme.colors.onPrimary}; }
`;

export const More = styled.section`
  padding: ${({ theme }) => theme.space.xxl} 0;

  /* Only the section's own heading: the cards below have their own h2s. */
  > h2 {
    ${textStyle('headlineMd')}
    margin: 0 0 ${({ theme }) => theme.space.xl};
  }
`;

export const MoreGrid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  gap: ${({ theme }) => theme.space.xl};
  margin: 0;
  padding: 0;
  list-style: none;
`;
