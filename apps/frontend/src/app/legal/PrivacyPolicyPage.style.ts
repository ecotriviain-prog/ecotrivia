import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

// ---- section cards ----

export const Card = styled.section<{ $tint?: boolean }>`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  align-content: start;
  padding: ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme, $tint }) => ($tint ? theme.colors.surfaceContainer : theme.colors.surface)};

  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }
`;

export const CardHead = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: ${({ theme }) => theme.space.md};

  h2 { margin: 0; }
  && p { ${textStyle('bodySm')} margin-top: 2px; }
`;

/** "What we collect": six columns on wide screens, fewer as the screen narrows. */
export const Facts = styled.ul`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;

  ${media.lg} { grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: ${({ theme }) => theme.space.lg}; }
  ${media.sm} { grid-template-columns: minmax(0, 1fr); row-gap: 0; }
`;

export const Fact = styled.li`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  justify-items: center;
  align-content: start;
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  text-align: center;
  color: ${({ theme }) => theme.colors.primaryStrong};

  & + & { border-left: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
  h3 { ${textStyle('titleSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  && p { ${textStyle('bodySm')} }

  ${media.lg} { &:nth-child(3n + 1) { border-left: none; } }
  ${media.sm} {
    grid-template-columns: 28px minmax(0, 1fr);
    justify-items: start;
    text-align: left;
    padding: ${({ theme }) => theme.space.sm} 0;
    & + & { border-left: none; border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
    svg { grid-row: span 2; }
  }
`;

/** A body beside a callout (how we use it, who we share it with). */
export const Split = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: ${({ theme }) => theme.space.lg};
  align-items: center;

  ${media.md} { grid-template-columns: minmax(0, 1fr); }
`;

export const Stack = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
`;

export const Checks = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  list-style: none;

  li { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: ${({ theme }) => theme.space.xs}; align-items: start; }
  li > svg { margin-top: 3px; color: ${({ theme }) => theme.colors.primary}; }
`;

export const Callout = styled.aside`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.md};
  align-items: center;
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.primaryStrong};

  && p { color: ${({ theme }) => theme.colors.onPrimaryContainer}; }
`;

/** The note under the sharing tiles. */
export const SideNote = styled.p`
  && { ${textStyle('bodySm')} }
`;

/** Who we share with: small tiles, as many per row as fit. */
export const Partners = styled.ul`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));

  ${media.lg} { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  ${media.sm} { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Partner = styled.li`
  display: grid;
  gap: ${({ theme }) => theme.space.xxs};
  justify-items: center;
  align-content: start;
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.xs};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  text-align: center;
  color: ${({ theme }) => theme.colors.primaryStrong};

  /* Whole words only: "OpenStreetMap" must not split mid-word. */
  overflow-wrap: normal;
  strong { ${textStyle('titleSm')} }
  && p { ${textStyle('bodySm')} }
`;

/** The small cards, three to a row. */
export const Trio = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.lg};

  ${media.lg} { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  ${media.sm} { grid-template-columns: minmax(0, 1fr); gap: ${({ theme }) => theme.space.md}; }
`;

// ---- contact band ----

export const Contact = styled.section`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: ${({ theme }) => theme.space.lg};
  align-items: center;
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.xl};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.primaryStrong};

  h2 { margin: 0 0 ${({ theme }) => theme.space.xxs}; }
  && p { color: ${({ theme }) => theme.colors.onPrimaryContainer}; }

  ${media.md} {
    grid-template-columns: auto minmax(0, 1fr);
    padding: ${({ theme }) => theme.space.lg};
    > a { grid-column: 1 / -1; justify-self: start; }
  }
`;

export const MailButton = styled.a`
  && {
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.xs};
    padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg};
    background: ${({ theme }) => theme.colors.primaryStrong};
    color: ${({ theme }) => theme.colors.onPrimary};
    ${textStyle('labelLg')}
    text-decoration: none;
    white-space: nowrap;
    transition: background ${({ theme }) => theme.transition.fast};
  }
  &&:hover { background: ${({ theme }) => theme.colors.primaryHover}; }
`;
