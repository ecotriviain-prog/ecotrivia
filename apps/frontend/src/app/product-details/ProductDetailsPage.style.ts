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
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  li + li::before { content: '›'; color: ${({ theme }) => theme.colors.outlineStrong}; }
  a { color: ${({ theme }) => theme.colors.textSecondary}; }
  a:hover { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
  li[aria-current] { color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }

  /* Phones: one line of Home › nearest category › product (any levels between are left out).
     Long names shorten with "…", the product's first. */
  ${media.sm} {
    margin-top: ${({ theme }) => theme.space.sm};
    ol { flex-wrap: nowrap; }
    li { display: block; flex-shrink: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    li:not(:first-child):not(:nth-last-child(-n + 2)) { display: none; }
    li:nth-last-child(2):not(:first-child) { flex-shrink: 1; min-width: 4em; }
    li[aria-current] { flex-shrink: 3; min-width: 3em; overflow-wrap: normal; }
    li + li::before { margin-right: 4px; }
  }
`;

/** Phones: name, tagline and rating sit above the photos. */
export const TitleTop = styled.div`
  padding-top: ${({ theme }) => theme.space.sm};
  h1 { ${textStyle('headlineMd')} overflow-wrap: anywhere; }
`;

/** The name, tagline and rating, with the wishlist heart on the right. */
export const TitleRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};
  > div { min-width: 0; }
  ${media.sm} { > button { width: 44px; height: 44px; } }
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.xxl};
  align-items: start;
  padding: ${({ theme }) => theme.space.lg} 0 ${({ theme }) => theme.space.xl};

  /* The photos stay in view while the (often long) choices column scrolls past. */
  > :first-child { position: sticky; top: calc(${({ theme }) => theme.layout.headerTotalHeight} + ${({ theme }) => theme.space.md}); }

  ${media.md} { grid-template-columns: minmax(0, 1fr); gap: ${({ theme }) => theme.space.lg}; > :first-child { position: static; } }
  ${media.sm} { padding-top: ${({ theme }) => theme.space.md}; }
`;

export const Info = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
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
  color: ${({ theme }) => theme.colors.text};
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
/** "Plants are only for representation purpose." under the name. */
export const PhotoNote = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  svg { flex-shrink: 0; margin-top: 2px; }
`;

export const Stock = styled.p<{ $tone: 'ok' | 'low' | 'out' }>`
  ${textStyle('labelLg')}
  display: inline-flex;
  justify-self: start;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: 6px 14px 6px 8px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $tone }) => ($tone === 'ok' ? theme.colors.primaryContainer : theme.colors.surfaceContainer)};
  color: ${({ theme, $tone }) =>
    ({ ok: theme.colors.onPrimaryContainer, low: theme.colors.warning, out: theme.colors.error })[$tone]};
  font-weight: 600;

  svg {
    padding: 3px;
    border-radius: 50%;
    background: ${({ theme, $tone }) => ($tone === 'ok' ? theme.colors.primary : 'transparent')};
    color: ${({ theme, $tone }) => ($tone === 'ok' ? theme.colors.onPrimary : 'currentColor')};
  }
`;

/** Quantity, Add to cart (grows), Buy it now. On phones Buy it now takes its own full row. */
export const BuyRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};

  > button { flex: 1 1 160px; min-height: 54px; border-radius: ${({ theme }) => theme.radius.pill}; }
  > button:first-of-type { box-shadow: ${({ theme }) => theme.shadow.md}; }
  /* The quantity stepper, rounded to match the buttons. */
  > div:first-child { min-height: 54px; padding: 0 6px; border-radius: ${({ theme }) => theme.radius.pill}; border-color: ${({ theme }) => theme.colors.outlineVariant}; box-shadow: ${({ theme }) => theme.shadow.sm}; }
  ${media.sm} { > button:last-child { flex-basis: 100%; } }
`;

export const PriceRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};

  small { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; }
`;

/** "Only 4 left in stock" over a short bar. */
export const StockMeter = styled.p`
  ${textStyle('labelMd')}
  display: grid;
  gap: 6px;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.textSecondary};

  strong { color: ${({ theme }) => theme.colors.warning}; }
  i { display: block; height: 4px; border-radius: ${({ theme }) => theme.radius.pill}; background: ${({ theme }) => theme.colors.outlineVariant}; overflow: hidden; }
  b { display: block; height: 100%; border-radius: inherit; background: ${({ theme }) => theme.colors.warning}; }
`;

export const Gift = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  svg { flex-shrink: 0; margin-top: 2px; color: ${({ theme }) => theme.colors.primary}; }
`;

/** Promise bands (plant guarantee, returns): warm, rounded, one per line. */
export const Bands = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    ${textStyle('labelLg')}
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.tertiaryContainer};
    color: ${({ theme }) => theme.colors.onTertiaryContainer};
  }
  li[data-strong] { background: ${({ theme }) => theme.colors.tertiaryStrong}; color: ${({ theme }) => theme.colors.onTertiary}; }
  svg { flex-shrink: 0; }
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
    color: ${({ theme }) => theme.colors.text};
    overflow-wrap: anywhere;
    min-width: 0;
  }
  svg { flex-shrink: 0; margin-top: 2px; color: ${({ theme }) => theme.colors.primary}; }
`;


/** Stars under the name, jumping to the reviews. */
export const RatingLink = styled.a`
  display: inline-flex;
  margin-top: ${({ theme }) => theme.space.xs};
  text-decoration: none;

  &:hover span { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
`;
