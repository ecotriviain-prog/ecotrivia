import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Crumbs = styled.nav`
  margin-top: ${({ theme }) => theme.space.lg};

  ol {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    ${textStyle('labelMd')}
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    color: ${({ theme }) => theme.colors.textMuted};
  }
  li + li::before { content: '›'; color: ${({ theme }) => theme.colors.outlineStrong}; }
  a { color: ${({ theme }) => theme.colors.textSecondary}; }
  a:hover { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
  li[aria-current] { color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }

  ${media.sm} { margin-top: ${({ theme }) => theme.space.md}; }
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.xxl};
  align-items: start;
  padding: ${({ theme }) => theme.space.lg} 0 ${({ theme }) => theme.space.xl};

  ${media.md} { grid-template-columns: minmax(0, 1fr); gap: ${({ theme }) => theme.space.lg}; }
  ${media.sm} { padding-top: ${({ theme }) => theme.space.md}; }
`;

export const Info = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  align-content: start;
  min-width: 0;

  h1 { overflow-wrap: anywhere; }
  ${media.sm} { h1 { ${textStyle('headlineMd')} } }
`;

export const Badges = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Highlights = styled.dl`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;

  div {
    padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surfaceContainer};
    min-width: 0;
  }
  dt { ${textStyle('labelSm')} text-transform: uppercase; letter-spacing: 0.05em; color: ${({ theme }) => theme.colors.textMuted}; }
  dd { ${textStyle('bodyMd')} margin: 2px 0 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }

  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;

export const Divider = styled.hr`
  width: 100%;
  border: none;
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  margin: 0;
`;

export const Stock = styled.p<{ $tone: 'ok' | 'low' | 'out' }>`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  color: ${({ theme, $tone }) =>
    ({ ok: theme.colors.success, low: theme.colors.warning, out: theme.colors.error })[$tone]};
`;

export const BuyRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};

  ${media.sm} { > button { flex: 1; } }
`;

export const Notice = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};

  a { text-decoration: underline; font-weight: 600; }
`;

export const Perks = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: ${({ theme }) => theme.space.sm};

  li {
    ${textStyle('bodyMd')}
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  svg { color: ${({ theme }) => theme.colors.primary}; flex-shrink: 0; }
`;

export const About = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  max-width: 760px;
  padding: ${({ theme }) => theme.space.lg} 0;
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  p { ${textStyle('bodyLg')} color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
`;

export const Related = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.xl} 0 ${({ theme }) => theme.space.xxl};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;
