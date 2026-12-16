import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Card = styled.section`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};
  min-width: 0;
  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }
`;

export const Head = styled.div`
  h3 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  p { ${textStyle('bodyMd')} margin: 2px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Body = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
`;
