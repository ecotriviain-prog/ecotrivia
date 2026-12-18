import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Comfortable reading: body text a little larger than the shop's, roomy line height. */
export const Body = styled.div`
  ${textStyle('bodyLg')}
  line-height: 1.75;
  color: ${({ theme }) => theme.colors.text};
  overflow-wrap: anywhere;

  h2 {
    ${textStyle('headlineSm')}
    margin: ${({ theme }) => theme.space.xxl} 0 ${({ theme }) => theme.space.sm};
    scroll-margin-top: 96px;
  }
  h3 {
    ${textStyle('titleLg')}
    margin: ${({ theme }) => theme.space.xl} 0 ${({ theme }) => theme.space.xs};
    scroll-margin-top: 96px;
  }
  p { margin: 0 0 ${({ theme }) => theme.space.md}; }
  ul {
    margin: 0 0 ${({ theme }) => theme.space.md};
    padding-left: 1.25em;
  }
  li { margin-bottom: ${({ theme }) => theme.space.xs}; }
  li::marker { color: ${({ theme }) => theme.colors.primary}; }
  strong { font-weight: 600; }
  a {
    color: ${({ theme }) => theme.colors.primary};
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  a:hover { text-decoration-thickness: 2px; }

  ${media.sm} {
    ${textStyle('bodyMd')}
    line-height: 1.7;
    h2 { margin-top: ${({ theme }) => theme.space.xl}; }
  }
`;
