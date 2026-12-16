import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};

  h2 { ${textStyle('displaySm')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  p { ${textStyle('bodyLg')} margin: 4px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }

  ${media.sm} { h2 { ${textStyle('headlineMd')} } p { ${textStyle('bodyMd')} } }
`;
