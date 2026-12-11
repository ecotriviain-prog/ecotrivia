import styled, { css } from 'styled-components';
import { textStyle } from '@/theme';

export const Backdrop = styled.div<{ $open: boolean }>`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.overlay};
  background: rgba(10, 20, 14, 0.45);
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  transition:
    opacity 240ms ease,
    visibility 0s linear ${({ $open }) => ($open ? '0s' : '240ms')};

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const Panel = styled.div<{ $open: boolean }>`
  position: absolute;
  inset: 0 auto 0 0;
  width: min(88vw, 380px);
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.lg};
  transform: translateX(${({ $open }) => ($open ? '0' : '-100%')});
  transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1);
  outline: none;
  /* Respect phone notches / home bars. */
  padding-bottom: env(safe-area-inset-bottom);

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.sm}
    ${({ theme }) => theme.space.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

export const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
`;

export const Sections = styled.ul`
  list-style: none;
  margin: 0;
  padding: ${({ theme }) => theme.space.xs} 0;

  > li + li { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
`;

export const ExtraLinks = styled(Sections)`
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

export const Row = styled.div<{ $active: boolean; $highlight: boolean }>`
  display: flex;
  align-items: stretch;
  min-height: 52px;
  color: ${({ theme, $highlight, $active }) =>
    $highlight ? theme.colors.tertiaryStrong : $active ? theme.colors.primary : theme.colors.text};
`;

export const RowLabel = styled.a`
  ${textStyle('titleMd')}
  flex: 1;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: 0 ${({ theme }) => theme.space.md};
  text-align: left;
  color: inherit;
  background: none;
  border: none;
  cursor: pointer;

  &:active { background: ${({ theme }) => theme.colors.surfaceContainer}; }
`;

export const Expand = styled.button`
  display: grid;
  place-items: center;
  width: 52px;
  background: none;
  border: none;
  border-left: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;

  svg { transition: transform ${({ theme }) => theme.transition.base}; }
  &[aria-expanded='true'] svg { transform: rotate(180deg); }
`;

/** Height animates with the grid-rows trick, so no measuring is needed. */
export const SubList = styled.div<{ $open: boolean }>`
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? '1fr' : '0fr')};
  transition: grid-template-rows 260ms ease;
  background: ${({ theme }) => theme.colors.surfaceContainer};

  > div {
    overflow: hidden;
    ${({ $open, theme }) => $open && css`padding: ${theme.space.xs} 0 ${theme.space.sm};`}
  }

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const Group = styled.div`
  & + & { margin-top: ${({ theme }) => theme.space.xs}; }
`;

export const GroupTitle = styled.p`
  ${textStyle('labelMd')}
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.lg} 2px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.textMuted};

  a { color: inherit; }
`;

export const SubLink = styled.a<{ $highlight?: boolean }>`
  ${textStyle('bodyLg')}
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 ${({ theme }) => theme.space.lg};
  color: ${({ theme, $highlight }) => ($highlight ? theme.colors.tertiaryStrong : theme.colors.textSecondary)};

  &:active { background: ${({ theme }) => theme.colors.surfaceContainerHigh}; }
  &[aria-current='page'] { color: ${({ theme }) => theme.colors.primary}; font-weight: 600; }
`;

export const Footer = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.md};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  background: ${({ theme }) => theme.colors.background};
`;
