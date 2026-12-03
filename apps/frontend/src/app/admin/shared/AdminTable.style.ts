import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

/**
 * Admin data table. On phones every row turns into a card and each cell shows
 * its column name from `data-label`.
 */
export const TableWrap = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow-x: auto;

  ${media.sm} { background: transparent; border: none; border-radius: 0; overflow: visible; }
`;

export const Table = styled.table`
  width: 100%;
  min-width: 820px; /* below this the wrapper scrolls sideways (tablets) */
  border-collapse: collapse;

  ${media.sm} {
    min-width: 0;
    &, tbody { display: block; }
    thead { display: none; }
  }
`;

export const Th = styled.th<{ $align?: 'left' | 'center' | 'right'; $width?: string }>`
  ${textStyle('labelSm')}
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  text-align: ${({ $align = 'left' }) => $align};
  text-transform: uppercase;
  letter-spacing: 0.06em;
  white-space: nowrap;
  width: ${({ $width }) => $width ?? 'auto'};
  color: ${({ theme }) => theme.colors.textMuted};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

export const Tr = styled.tr<{ $depth?: number; $dimmed?: boolean; $group?: boolean }>`
  transition: background ${({ theme }) => theme.transition.fast};
  background: ${({ theme, $depth = 0 }) => ($depth > 0 ? theme.colors.background : theme.colors.surface)};

  & + & td { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
  ${({ $group, theme }) => $group && css`& td { border-top: 2px solid ${theme.colors.outline} !important; }`}
  &:hover { background: ${({ theme }) => theme.colors.surfaceContainer}; }
  &[aria-busy='true'] { opacity: 0.55; }
  ${({ $dimmed }) => $dimmed && css`td:not([data-keep]) { opacity: 0.6; }`}

  ${media.sm} {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
    margin: 0 0 ${({ theme }) => theme.space.sm} ${({ $depth = 0 }) => $depth * 14}px;
    padding: ${({ theme }) => theme.space.md};
    border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
    border-left: 3px solid ${({ theme, $depth = 0 }) => ($depth === 0 ? theme.colors.primary : theme.colors.outline)};
    border-radius: ${({ theme }) => theme.radius.md};

    & + & td { border-top: none; }
    ${({ $group }) => $group && css`& td { border-top: none !important; }`}
  }
`;

export const Td = styled.td<{ $align?: 'left' | 'center' | 'right' }>`
  ${textStyle('bodyMd')}
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  text-align: ${({ $align = 'left' }) => $align};
  vertical-align: middle;
  color: ${({ theme }) => theme.colors.textSecondary};

  ${media.sm} {
    display: contents;
    padding: 0;

    /* Each cell: "Label    value" on its own line of the card. */
    &[data-label]::before {
      content: attr(data-label);
      ${textStyle('labelSm')}
      align-self: center;
      text-transform: uppercase;
      color: ${({ theme }) => theme.colors.textMuted};
    }
    &[data-label] > * { justify-self: start; }
    /* The main cell spans the whole card width. */
    &[data-wide] > * { grid-column: 1 / -1; }
  }
`;

/** Wraps a cell's content so it can be a grid item on phones. */
export const Cell = styled.div<{ $align?: 'left' | 'center' | 'right'; $nowrap?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $align = 'left' }) =>
    $align === 'right' ? 'flex-end' : $align === 'center' ? 'center' : 'flex-start'};
  gap: ${({ theme }) => theme.space.xs};
  flex-wrap: ${({ $nowrap }) => ($nowrap ? 'nowrap' : 'wrap')};
  white-space: ${({ $nowrap }) => ($nowrap ? 'nowrap' : 'normal')};
  > * { flex-shrink: 0; }

  ${media.sm} { justify-content: flex-start; flex-wrap: wrap; white-space: normal; > * { flex-shrink: 1; } }
`;

export const OrderButtons = styled.div`
  display: inline-grid;
  grid-auto-flow: column;
  gap: 2px;
`;

/** Name with tree indentation: `$depth` 0 = top level. */
export const NameCell = styled.div<{ $depth: number }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 210px;
  padding-left: ${({ $depth }) => $depth * 22}px;

  ${media.sm} { padding-left: 0; min-width: 0; }
`;

export const Branch = styled.span`
  ${textStyle('bodyMd')}
  color: ${({ theme }) => theme.colors.outlineStrong};
  flex-shrink: 0;
`;

export const Glyph = styled.span<{ $small?: boolean }>`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: ${({ $small }) => ($small ? 32 : 40)}px;
  height: ${({ $small }) => ($small ? 32 : 40)}px;
  font-size: ${({ $small }) => ($small ? 17 : 22)}px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
`;

export const NameText = styled.div`
  display: grid;
  min-width: 0;

  strong {
    ${textStyle('titleSm')}
    color: ${({ theme }) => theme.colors.text};
    overflow-wrap: break-word;
  }
  small {
    ${textStyle('bodySm')}
    color: ${({ theme }) => theme.colors.textMuted};
    overflow-wrap: anywhere;
  }
`;

export const Muted = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
  overflow-wrap: anywhere;
`;

/** A URL on one line, cut with … (full text in the title tooltip). */
export const LinkText = styled.code`
  ${textStyle('bodySm')}
  display: inline-block;
  max-width: 190px;
  padding: 2px 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.textSecondary};

  ${media.sm} { max-width: 52vw; }
`;

/** Icon + text, e.g. "🏷 Planters & Pots". */
export const Target = styled.span`
  ${textStyle('bodySm')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: ${({ theme }) => theme.colors.text};

  svg { color: ${({ theme }) => theme.colors.tertiaryStrong}; flex-shrink: 0; }
`;

export const Count = styled.span<{ $zero?: boolean }>`
  ${textStyle('titleSm')}
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $zero }) => ($zero ? theme.colors.textMuted : theme.colors.text)};
`;

export const EmptyRow = styled.td`
  ${textStyle('bodyMd')}
  padding: ${({ theme }) => theme.space.xl};
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

/** Arrow that opens / closes a row's children. Points right when closed, down when open. */
export const ExpandButton = styled.button`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: transparent;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast}, color ${({ theme }) => theme.transition.fast};

  svg { transform: rotate(-90deg); transition: transform ${({ theme }) => theme.transition.base}; }
  &[aria-expanded='true'] svg { transform: none; }

  &:hover { background: ${({ theme }) => theme.colors.surfaceContainer}; color: ${({ theme }) => theme.colors.primary}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 1px; }
  &:disabled { opacity: 0.4; cursor: default; }

  @media (prefers-reduced-motion: reduce) { svg { transition: none; } }
`;

/** Keeps names lined up on rows that have nothing to open. */
export const ExpandSpacer = styled.span`
  flex-shrink: 0;
  width: 28px;
`;
