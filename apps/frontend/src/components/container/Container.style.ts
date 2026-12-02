import styled from 'styled-components';
import { media } from '@/theme';

export const Container = styled.div`
  width: 100%;
  max-width: ${({ theme }) => theme.layout.maxWidth};
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.layout.gutter};

  ${media.sm} {
    padding: 0 ${({ theme }) => theme.space.md};
  }
`;

export const PageSection = styled.section<{ $tone?: 'default' | 'muted' }>`
  padding: ${({ theme }) => theme.space.xxxl} 0;
  background: ${({ theme, $tone }) => ($tone === 'muted' ? theme.colors.surfaceContainer : 'transparent')};

  ${media.sm} {
    padding: ${({ theme }) => theme.space.xxl} 0;
  }
`;
