import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Article = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  margin: ${({ theme }) => theme.space.xl} 0;
  padding: ${({ theme }) => theme.space.xl};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  > h2 { ${textStyle('headlineMd')} margin: 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }

  ${media.sm} {
    padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md};
    > h2 { ${textStyle('headlineSm')} }
  }
`;

export const Block = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  max-width: 75ch;

  h3 {
    ${textStyle('titleLg')}
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    margin: 0;
    color: ${({ theme }) => theme.colors.text};
    overflow-wrap: anywhere;
  }
  /* A short green bar before each heading. */
  h3::before {
    content: '';
    flex-shrink: 0;
    width: 4px;
    align-self: stretch;
    border-radius: 2px;
    background: ${({ theme }) => theme.colors.primary};
  }
  p { ${textStyle('bodyLg')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }

  ${media.sm} { h3 { ${textStyle('titleMd')} } p { ${textStyle('bodyMd')} } }
`;
