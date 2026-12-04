import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Shelf = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.xxl} 0;

  ${media.sm} { gap: ${({ theme }) => theme.space.md}; padding: ${({ theme }) => theme.space.xl} 0; }
`;

export const Title = styled.h2<{ $centered?: boolean }>`
  ${textStyle('displaySm')}
  font-weight: 600;
  margin: 0;
  text-align: ${({ $centered }) => ($centered ? 'center' : 'left')};
  color: ${({ theme }) => theme.colors.text};

  ${media.sm} { ${textStyle('headlineMd')} }
`;
