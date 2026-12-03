import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Shared layout for admin list pages (categories, menu, …). */
export const Wrapper = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.lg};
  max-width: 1180px;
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
  flex-shrink: 0;
`;

/** Counts + search above a table. */
export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};
`;

export const Stats = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Stat = styled.span`
  ${textStyle('labelMd')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.textSecondary};

  strong { color: ${({ theme }) => theme.colors.text}; }
`;

export const SearchBox = styled.div`
  width: 300px;
  max-width: 100%;
`;

// ── Forms (shown inside a Modal) ────────────────────────────────────────────

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.xl};

  ${media.sm} { padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md}; }
`;

export const FormTitle = styled.h2`
  ${textStyle('titleLg')}
  padding-right: ${({ theme }) => theme.space.xl}; /* clear the ✕ */
  color: ${({ theme }) => theme.colors.text};
`;

export const FormIntro = styled.p`
  ${textStyle('bodySm')}
  margin-top: -${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Hint = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.sm};
  padding-top: ${({ theme }) => theme.space.sm};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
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

/** Expand/collapse-all buttons and the search box, side by side. */
export const ToolbarEnd = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
`;
