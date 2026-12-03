import { NavLink } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';
import { IconButton } from '../icon-button';

export const Bar = styled.header<{ $scrolled: boolean }>`
  position: sticky;
  top: 0;
  z-index: ${({ theme }) => theme.zIndex.header};
  background: ${({ theme }) => theme.colors.background}F2;
  backdrop-filter: saturate(1.4) blur(12px);
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  box-shadow: ${({ theme, $scrolled }) => ($scrolled ? theme.shadow.md : 'none')};
  transition: box-shadow ${({ theme }) => theme.transition.base};
`;

export const Top = styled.div`
  height: ${({ theme }) => theme.layout.headerHeight};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};

  ${media.md} { height: 64px; gap: ${({ theme }) => theme.space.sm}; }
`;

/** ☰ — only where the menu bar is hidden. */
export const MenuToggle = styled(IconButton)`
  display: none;
  margin-left: -${({ theme }) => theme.space.xs};

  ${media.md} { display: inline-flex; }
`;

export const Logo = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;

  ${media.md} {
    img { height: 42px; width: auto; }
  }
`;

export const SearchForm = styled.form`
  flex: 1;
  max-width: 560px;
  margin: 0 auto;

  ${media.sm} { display: none; }
`;

/** Phones: search gets its own full-width row under the logo. */
export const MobileSearch = styled.form`
  display: none;

  ${media.sm} {
    display: block;
    padding-bottom: ${({ theme }) => theme.space.sm};
  }
`;

export const DesktopActions = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;

  ${media.md} { display: none; }
`;

export const CompactActions = styled.div`
  display: none;
  align-items: center;
  gap: 2px;
  margin-left: auto;
  margin-right: -${({ theme }) => theme.space.xs};

  ${media.md} { display: flex; }
  /* Tablet: search sits between logo and icons, so no auto margin needed. */
  ${media.md} { margin-left: 0; }
  ${media.sm} { margin-left: auto; }
`;

export const DrawerAccount = styled.p`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};

  strong { color: ${({ theme }) => theme.colors.text}; font-weight: 600; }
`;
