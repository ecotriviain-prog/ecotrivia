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

export const Tagline = styled.p`
  ${textStyle('bodyLg')}
  margin: 4px 0 0;
  color: ${({ theme }) => theme.colors.textSecondary};
  overflow-wrap: anywhere;
`;

export const Saving = styled.p`
  ${textStyle('bodyMd')}
  margin: -8px 0 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  strong { color: ${({ theme }) => theme.colors.success}; }
`;

/** A bundle's contents, linking to each product. */
export const Bundle = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};

  h2 { ${textStyle('titleMd')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  ul { display: grid; gap: ${({ theme }) => theme.space.xs}; margin: 0; padding: 0; list-style: none; }
  li > a, li > div {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr);
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    padding: ${({ theme }) => theme.space.xs};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surfaceContainer};
    color: ${({ theme }) => theme.colors.text};
    text-decoration: none;
  }
  li > a:hover strong { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
  li > a:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  li > * > :first-child { width: 56px; height: 56px; border-radius: ${({ theme }) => theme.radius.sm}; overflow: hidden; }
  span { display: grid; min-width: 0; }
  strong { ${textStyle('labelLg')} overflow-wrap: anywhere; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; overflow-wrap: anywhere; }
`;

/** Quick facts under the price. */
export const Facts = styled.dl`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(130px, 100%), 1fr));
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

/** Accordions below the photos: about, guides, specifications, questions. */
export const Sections = styled.section`
  display: grid;
  max-width: 860px;
  padding-bottom: ${({ theme }) => theme.space.xl};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

export const Section = styled.details`
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({ theme }) => theme.space.md};
    padding: ${({ theme }) => theme.space.md} 0;
    cursor: pointer;
    list-style: none;
    color: ${({ theme }) => theme.colors.text};

    &::-webkit-details-marker { display: none; }
    &:hover h2 { color: ${({ theme }) => theme.colors.primary}; }
    &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
    svg { flex-shrink: 0; transition: transform 0.2s ease; color: ${({ theme }) => theme.colors.textSecondary}; }
  }
  h2 { ${textStyle('titleLg')} margin: 0; overflow-wrap: anywhere; }
  &[open] summary svg { transform: rotate(180deg); }
  &[open] { padding-bottom: ${({ theme }) => theme.space.lg}; }

  > p { ${textStyle('bodyLg')} margin: 0 0 ${({ theme }) => theme.space.sm}; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
  h3 { ${textStyle('titleMd')} margin: ${({ theme }) => theme.space.md} 0 ${({ theme }) => theme.space.sm}; color: ${({ theme }) => theme.colors.text}; }

  ${media.sm} { h2 { ${textStyle('titleMd')} } }
`;

export const Points = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    ${textStyle('bodyMd')}
    display: flex;
    align-items: flex-start;
    gap: ${({ theme }) => theme.space.sm};
    color: ${({ theme }) => theme.colors.textSecondary};
    overflow-wrap: anywhere;
    min-width: 0;
  }
  svg { flex-shrink: 0; margin-top: 2px; color: ${({ theme }) => theme.colors.primary}; }
`;

export const Specs = styled.table`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;

  th, td {
    ${textStyle('bodyMd')}
    padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
    text-align: left;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  th { width: 40%; font-weight: 600; color: ${({ theme }) => theme.colors.text}; }
  td { color: ${({ theme }) => theme.colors.textSecondary}; }
  tr:nth-child(odd) { background: ${({ theme }) => theme.colors.surfaceContainer}; }

  ${media.sm} { th, td { padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm}; } }
`;

export const Faq = styled.dl`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  margin: 0;

  dt { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }
  dd { ${textStyle('bodyMd')} margin: 4px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; white-space: pre-line; }
`;

export const Related = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.xl} 0 ${({ theme }) => theme.space.xxl};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;
