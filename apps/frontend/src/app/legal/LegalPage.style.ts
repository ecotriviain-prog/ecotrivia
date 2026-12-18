import styled from 'styled-components';
import { textStyle } from '@/theme';

/** Shared look for the privacy policy and terms: one readable column of headed sections. */
export const Article = styled.article`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  max-width: 760px;
  padding: ${({ theme }) => theme.space.xxl} 0;
  overflow-wrap: anywhere;

  h2 { margin-top: ${({ theme }) => theme.space.md}; }
  p, li { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; }
  p { margin: 0; }
  ul { margin: 0; padding-left: ${({ theme }) => theme.space.lg}; display: grid; gap: ${({ theme }) => theme.space.xs}; }
  strong { color: ${({ theme }) => theme.colors.text}; font-weight: 600; }
  a { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
`;

export const Updated = styled.p`
  && { ${textStyle('bodySm')} margin-top: -${({ theme }) => theme.space.sm}; }
`;
