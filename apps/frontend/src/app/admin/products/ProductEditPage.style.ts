import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Page = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  max-width: 1180px;
`;

/** Title + save, kept in view while scrolling a long form. */
export const Bar = styled.div`
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.lg};
  margin: -${({ theme }) => theme.space.sm} 0 0;
  padding: ${({ theme }) => theme.space.sm} 0;
  background: ${({ theme }) => theme.colors.background};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

export const BarTitle = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  a {
    ${textStyle('labelMd')}
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: ${({ theme }) => theme.colors.textSecondary};
    text-decoration: none;
    &:hover { color: ${({ theme }) => theme.colors.primary}; }
  }
  h1 { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

export const BarActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  flex-shrink: 0;
`;

export const SaveState = styled.span<{ $tone: 'ok' | 'dirty' }>`
  ${textStyle('labelMd')}
  color: ${({ theme, $tone }) => ($tone === 'ok' ? theme.colors.success : theme.colors.warning)};
`;

export const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: ${({ theme }) => theme.space.lg};
  align-items: start;
`;

export const Stack = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
`;

export const Panel = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
`;

export const PanelHead = styled.header`
  display: grid;
  gap: 2px;

  h2 { ${textStyle('titleMd')} color: ${({ theme }) => theme.colors.text}; }
  p { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const StatusChoice = styled.label<{ $checked: boolean }>`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 2px ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.outline)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $checked }) => ($checked ? theme.colors.primaryContainer : theme.colors.surface)};
  cursor: pointer;

  input { grid-row: span 2; margin-top: 3px; accent-color: ${({ theme }) => theme.colors.primary}; }
  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; }
  span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  &:has(input:disabled) { cursor: not-allowed; opacity: 0.6; }
`;

export const Checklist = styled.ul`
  ${textStyle('bodySm')}
  display: grid;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;

  li { display: flex; align-items: center; gap: 6px; color: ${({ theme }) => theme.colors.textSecondary}; }
  li[data-ok='true'] svg { color: ${({ theme }) => theme.colors.success}; }
  li[data-ok='false'] svg { color: ${({ theme }) => theme.colors.error}; }
`;

/** Under the status: why shoppers can't buy it, with a jump to the stock boxes. */
export const ShopperNote = styled.div`
  ${textStyle('bodySm')}
  display: grid;
  justify-items: start;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-left: 3px solid ${({ theme }) => theme.colors.error};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.errorContainer};
  color: ${({ theme }) => theme.colors.text};

  strong { color: ${({ theme }) => theme.colors.error}; }
`;

export const UrlPreview = styled.code`
  ${textStyle('bodySm')}
  overflow-wrap: anywhere;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Problems = styled.div`
  ${textStyle('bodySm')}
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.errorContainer};
  color: ${({ theme }) => theme.colors.error};

  ul { margin: 4px 0 0; padding-left: 18px; }
`;

/** Size guide select with its "Manage" link beside it. */
export const SizeGuidePick = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 320px) auto;
  gap: ${({ theme }) => theme.space.sm};
  align-items: center;
  justify-content: start;
`;
