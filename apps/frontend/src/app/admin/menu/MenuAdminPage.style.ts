import styled from 'styled-components';
import { textStyle } from '@/theme';

/** "What the menu bar looks like" strip above the table. */
export const Preview = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};
`;

export const PreviewBar = styled.ul`
  list-style: none;
  margin: 0;
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
`;

export const PreviewItem = styled.li<{ $highlight: boolean }>`
  ${textStyle('labelMd')}
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 0;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme, $highlight }) => ($highlight ? theme.colors.tertiaryStrong : theme.colors.text)};
`;
