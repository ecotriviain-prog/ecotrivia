import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Article = styled.article`
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  box-shadow: ${({ theme }) => theme.shadow.sm};

  /* The whole card opens the article. */
  h3 a::after {
    content: '';
    position: absolute;
    inset: 0;
  }
  &:hover h3 a {
    text-decoration: underline;
  }
`;

export const ArticleMedia = styled.div`
  aspect-ratio: 4 / 3;
  background: ${({ theme }) => theme.colors.surfaceContainer};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

export const ArticleBody = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.md};
  align-content: start;
  flex: 1;

  h3 {
    ${textStyle('titleLg')}
    font-family: ${({ theme }) => theme.fonts.headline};
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  h3 a {
    color: inherit;
    text-decoration: none;
  }
`;

export const Excerpt = styled.p`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

export const ReadMore = styled.span`
  ${textStyle('labelLg')}
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  text-underline-offset: 3px;
  margin-top: auto;
`;
