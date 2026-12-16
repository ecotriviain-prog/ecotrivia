import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Head = styled.div`
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.lg} 0;
  h2 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  p { ${textStyle('bodyMd')} margin: 4px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  ${media.sm} { padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md} 0; }
`;

export const Body = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }
`;

export const Reasons = styled.fieldset`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
  legend { ${textStyle('labelLg')} margin-bottom: ${({ theme }) => theme.space.xs}; padding: 0; color: ${({ theme }) => theme.colors.text}; font-weight: 600; }
`;

export const Reason = styled.label<{ $on: boolean }>`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  min-height: 44px;
  padding: 0 ${({ theme }) => theme.space.sm};
  border: 1.5px solid ${({ theme, $on }) => ($on ? theme.colors.primaryStrong : theme.colors.outlineVariant)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $on }) => ($on ? theme.colors.primaryContainer : theme.colors.surface)};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  input { flex: none; width: 18px; height: 18px; margin: 0; accent-color: ${({ theme }) => theme.colors.primary}; }
  &:has(input:focus-visible) { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Words = styled.label`
  ${textStyle('labelLg')}
  display: grid;
  gap: 6px;
  color: ${({ theme }) => theme.colors.text};
  textarea { resize: vertical; }
`;

export const Money = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.textSecondary};
  svg { flex: none; margin-top: 2px; color: ${({ theme }) => theme.colors.primaryStrong}; }
  strong { color: ${({ theme }) => theme.colors.text}; }
`;

export const Foot = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  ${media.sm} { > * { flex: 1; } }
`;
