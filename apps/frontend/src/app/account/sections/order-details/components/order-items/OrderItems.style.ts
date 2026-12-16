import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Box = styled.section`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};

  h3 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }
`;

export const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const Line = styled.li`
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md} 0;
  & + & { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
  &:last-child { padding-bottom: 0; }

  ${media.sm} { grid-template-columns: 64px minmax(0, 1fr) auto; gap: ${({ theme }) => theme.space.sm}; }
`;

export const Photo = styled(Link)`
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.primary};
  img { width: 100%; height: 100%; object-fit: cover; }
`;

export const Info = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  a {
    ${textStyle('titleMd')}
    color: ${({ theme }) => theme.colors.text};
    font-weight: 700;
    text-decoration: none;
    &:hover { color: ${({ theme }) => theme.colors.primaryStrong}; text-decoration: underline; }
  }
  span { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; }
  ${media.sm} { a { ${textStyle('titleSm')} font-weight: 700; } span { ${textStyle('bodySm')} } }
`;

export const Price = styled.strong`
  ${textStyle('titleMd')}
  align-self: start;
  padding-top: 2px;
  color: ${({ theme }) => theme.colors.text};
  font-weight: 700;
  ${media.sm} { ${textStyle('titleSm')} font-weight: 700; }
`;
