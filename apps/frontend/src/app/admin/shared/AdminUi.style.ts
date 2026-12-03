import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Shared layout for admin list pages (categories, menu, …). */
export const Wrapper = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.lg};
  max-width: 1040px;
`;

export const PageHeader = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.lg};

  ${media.sm} { flex-direction: column; }
`;

export const HeaderActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm};
`;

export const TreeList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
`;

/** One row; `$depth` indents children under their parent. */
export const TreeRow = styled.li<{ $depth: number; $dimmed: boolean }>`
  display: grid;
  grid-template-columns: auto auto 1fr auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  margin-left: ${({ $depth }) => $depth * 36}px;
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.xs}
    ${({ theme }) => theme.space.xs};
  background: ${({ theme, $depth }) => ($depth === 0 ? theme.colors.surface : theme.colors.background)};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-left: 3px solid ${({ theme, $depth }) => ($depth === 0 ? theme.colors.primary : theme.colors.outline)};
  border-radius: ${({ theme }) => theme.radius.md};

  > :not(:last-child) { opacity: ${({ $dimmed }) => ($dimmed ? 0.6 : 1)}; }
  &[aria-busy='true'] { opacity: 0.6; }

  ${media.sm} {
    margin-left: ${({ $depth }) => $depth * 14}px;
    grid-template-columns: auto minmax(0, 1fr);
    gap: ${({ theme }) => theme.space.xs};
    > :nth-child(2) { display: none; } /* icon tile */
    > :last-child { grid-column: 1 / -1; justify-self: end; }
  }
`;

export const FormSlot = styled.li<{ $depth: number }>`
  margin-left: ${({ $depth }) => $depth * 36}px;

  ${media.sm} { margin-left: 0; }
`;

export const Order = styled.div`
  display: grid;
  gap: 2px;
`;

export const Glyph = styled.span`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  font-size: 22px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
`;

export const Main = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  strong {
    ${textStyle('titleMd')}
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${({ theme }) => theme.space.xs};
    color: ${({ theme }) => theme.colors.text};
    overflow-wrap: anywhere;
  }
`;

export const Meta = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
  overflow-wrap: anywhere;
`;

export const RowActions = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.xs};

  ${media.sm} { gap: 2px; }
`;

// ── Inline forms ────────────────────────────────────────────────────────────

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.md};

  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }
`;

export const FormTitle = styled.h2`
  ${textStyle('titleLg')}
  color: ${({ theme }) => theme.colors.text};
`;

export const Hint = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.sm};
`;

/** Segmented choice, e.g. "Category / Link / Heading only". */
export const Segmented = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  justify-self: start;
`;

export const SegmentButton = styled.button`
  ${textStyle('labelMd')}
  min-height: 34px;
  padding: 0 ${({ theme }) => theme.space.md};
  border: none;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: transparent;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;

  &[aria-pressed='true'] {
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.primary};
    box-shadow: ${({ theme }) => theme.shadow.sm};
  }
`;
