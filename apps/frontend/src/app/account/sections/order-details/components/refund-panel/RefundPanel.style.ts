import styled, { css } from 'styled-components';
import { textStyle } from '@/theme';

export const Panel = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};
`;

export const Head = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  > svg { color: ${({ theme }) => theme.colors.primaryStrong}; }
  h3 { ${textStyle('titleLg')} margin: 0; color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
`;

export const Pill = styled.span<{ $done: boolean }>`
  ${textStyle('labelMd')}
  margin-left: auto;
  padding: 4px 12px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-weight: 600;
  ${({ theme, $done }) =>
    $done
      ? css`background: ${theme.colors.primaryContainer}; color: ${theme.colors.onPrimaryContainer};`
      : css`background: ${theme.colors.tertiaryContainer}; color: ${theme.colors.onTertiaryContainer};`}
`;

export const Amount = styled.p`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px ${({ theme }) => theme.space.sm};
  margin: 0;
  strong { ${textStyle('headlineSm')} color: ${({ theme }) => theme.colors.primaryStrong}; }
  span { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Steps = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Step = styled.li<{ $done?: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.sm};
  > span {
    display: grid;
    place-items: center;
    flex: none;
    width: 24px;
    height: 24px;
    margin-top: 1px;
    border-radius: 50%;
    border: 2px solid ${({ theme, $done }) => ($done ? theme.colors.primaryStrong : theme.colors.outline)};
    background: ${({ theme, $done }) => ($done ? theme.colors.primaryStrong : theme.colors.surface)};
    color: ${({ theme }) => theme.colors.onPrimary};
  }
  strong { ${textStyle('labelLg')} display: block; color: ${({ theme, $done }) => ($done ? theme.colors.text : theme.colors.textSecondary)}; font-weight: 600; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Reference = styled.p`
  ${textStyle('bodySm')}
  display: grid;
  gap: 2px;
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
  overflow-wrap: anywhere;
  &:empty { display: none; }
  code { font-family: inherit; color: ${({ theme }) => theme.colors.textSecondary}; font-weight: 600; }
`;
