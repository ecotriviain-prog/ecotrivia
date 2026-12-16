import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Card = styled.section`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  > svg { flex-shrink: 0; margin-top: 2px; color: ${({ theme }) => theme.colors.primaryStrong}; }
  > div { min-width: 0; }
  h3 { ${textStyle('titleMd')} margin: 0 0 6px; color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
  p { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
  p strong { color: ${({ theme }) => theme.colors.text}; font-weight: 600; }
  blockquote { ${textStyle('bodyMd')} margin: 0; font-style: italic; color: ${({ theme }) => theme.colors.textSecondary}; white-space: pre-line; }
`;
