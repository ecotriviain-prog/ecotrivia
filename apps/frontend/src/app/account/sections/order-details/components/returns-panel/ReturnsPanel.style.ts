import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Panel = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  scroll-margin-top: 120px;
  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }
`;

export const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  > svg { flex: none; margin-top: 2px; color: ${({ theme }) => theme.colors.primaryStrong}; }
  > div { flex: 1 1 260px; min-width: 0; }
  h3 { ${textStyle('titleLg')} margin: 0; color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
  p { ${textStyle('bodyMd')} margin: 4px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  strong { color: ${({ theme }) => theme.colors.text}; }
  ${media.sm} { > button { flex: 1 1 100%; } }
`;

export const Sent = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 12px 16px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};
  svg { flex: none; }
`;

export const List = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  list-style: none;
`;
