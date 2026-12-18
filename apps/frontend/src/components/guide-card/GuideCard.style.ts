import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Card = styled(Link)`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.space.md};
  height: 100%;
  color: inherit;
  text-decoration: none;

  h2 {
    ${textStyle('titleLg')}
    font-family: ${({ theme }) => theme.fonts.headline};
    margin: ${({ theme }) => theme.space.xxs} 0 ${({ theme }) => theme.space.xs};
    color: ${({ theme }) => theme.colors.text};
    overflow-wrap: anywhere;
  }
  p {
    ${textStyle('bodyMd')}
    margin: 0 0 ${({ theme }) => theme.space.sm};
    color: ${({ theme }) => theme.colors.textSecondary};
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  &:hover h2 { color: ${({ theme }) => theme.colors.primary}; }
  &:hover img { transform: scale(1.03); }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 4px; border-radius: ${({ theme }) => theme.radius.md}; }
`;

export const Photo = styled.div`
  display: grid;
  place-items: center;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  color: ${({ theme }) => theme.colors.primary};

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform ${({ theme }) => theme.transition.base};
  }
`;

export const Meta = styled.span`
  ${textStyle('labelMd')}
  display: block;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
