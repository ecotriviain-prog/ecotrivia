import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Intro = styled.header`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.xxl} 0 ${({ theme }) => theme.space.md};
  text-align: center;

  h1 { overflow-wrap: anywhere; }
  p { ${textStyle('bodyLg')} margin: 0 auto; max-width: 60ch; color: ${({ theme }) => theme.colors.textSecondary}; }

  ${media.sm} { padding-top: ${({ theme }) => theme.space.xl}; }
`;

export const Empty = styled.div`
  max-width: 640px;
  margin: 0 auto ${({ theme }) => theme.space.xxl};
`;
