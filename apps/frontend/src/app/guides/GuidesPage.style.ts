import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Page = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xl};
  padding: ${({ theme }) => theme.space.xxl} 0;

  ${media.sm} { padding: ${({ theme }) => theme.space.xl} 0; }
`;

export const Intro = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  max-width: 720px;

  p { ${textStyle('bodyLg')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

/** One column on phones, then as many ~300px+ columns as fit (three on desktop). */
export const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: ${({ theme }) => theme.space.xxl} ${({ theme }) => theme.space.xl};
  margin: 0;
  padding: 0;
  list-style: none;
`;
