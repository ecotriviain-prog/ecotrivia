import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Head = styled.div`
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.lg} 0;
  h2 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  p { ${textStyle('bodyMd')} margin: 4px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Body = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }
`;

export const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Chip = styled.button<{ $on: boolean }>`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  padding: 0 14px;
  border: 1.5px solid ${({ theme, $on }) => ($on ? theme.colors.primaryStrong : theme.colors.outline)};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $on }) => ($on ? theme.colors.primaryContainer : theme.colors.surface)};
  color: ${({ theme, $on }) => ($on ? theme.colors.onPrimaryContainer : theme.colors.text)};
  font-weight: 600;
  cursor: pointer;
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Row2 = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.md};
  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;

export const Row3 = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.md};
  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;

export const Check = styled.label`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  input { width: 18px; height: 18px; accent-color: ${({ theme }) => theme.colors.primary}; }
`;

export const Foot = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  ${media.sm} { > * { flex: 1; } }
`;
