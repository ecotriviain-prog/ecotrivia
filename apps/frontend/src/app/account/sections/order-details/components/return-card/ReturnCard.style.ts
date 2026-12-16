import styled, { css } from 'styled-components';
import { textStyle } from '@/theme';

export const Card = styled.article`
  display: grid;
  justify-items: start;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  > p { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.xs};
  width: 100%;
  h4 { ${textStyle('titleSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Pill = styled.span<{ $tone: 'wait' | 'good' | 'bad' | 'off' }>`
  ${textStyle('labelMd')}
  padding: 4px 12px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-weight: 600;
  ${({ theme, $tone }) =>
    ({
      wait: css`background: ${theme.colors.tertiaryContainer}; color: ${theme.colors.onTertiaryContainer};`,
      good: css`background: ${theme.colors.primaryContainer}; color: ${theme.colors.onPrimaryContainer};`,
      bad: css`background: ${theme.colors.errorContainer}; color: ${theme.colors.error};`,
      off: css`background: ${theme.colors.surfaceContainer}; color: ${theme.colors.textSecondary};`,
    })[$tone]}
`;

export const TeamNote = styled.p`
  ${textStyle('bodyMd')}
  margin: 0;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-left: 3px solid ${({ theme }) => theme.colors.primaryStrong};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.text};
  overflow-wrap: anywhere;
`;

export const Items = styled.ul`
  ${textStyle('bodyMd')}
  display: grid;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
  color: ${({ theme }) => theme.colors.text};
  span { color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Facts = styled.dl`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.lg};
  margin: 0;
  dt { ${textStyle('labelSm')} color: ${({ theme }) => theme.colors.textMuted}; text-transform: uppercase; }
  dd { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }
`;

export const Photos = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  list-style: none;
  img { display: block; width: 64px; height: 64px; object-fit: cover; border-radius: ${({ theme }) => theme.radius.sm}; }
`;
