import { Link, NavLink } from 'react-router-dom';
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
  /* Phone: one slim row with the logo in the middle (Logo is centred absolutely). */
  ${media.sm} { position: relative; height: 56px; gap: 0; }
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
  ${media.sm} {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    img { height: 38px; }
  }
`;

export const SearchForm = styled.form`
  flex: 1;
  max-width: 560px;
  margin: 0 auto;

  ${media.sm} { display: none; }
`;

/**
 * "Virtual store", right after the search bar: a soft green pill on wide screens,
 * icon only on tablets; phones use the icon among the header icons instead.
 */
export const VirtualStoreLink = styled(Link)`
  ${textStyle('labelLg')}
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  height: 44px;
  padding: 0 ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  color: ${({ theme }) => theme.colors.onSecondaryContainer};
  white-space: nowrap;
  transition: background ${({ theme }) => theme.transition.fast}, transform ${({ theme }) => theme.transition.fast};

  &:hover { background: ${({ theme }) => theme.colors.secondaryContainerHover}; }
  &:active { transform: scale(0.97); }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  ${media.lg} { span { display: none; } padding: 0; width: 44px; justify-content: center; }
  ${media.md} { display: none; }
`;

/** Phones only: the search icon (opens SearchPanel). */
export const PhoneOnly = styled(IconButton)`
  display: none;

  ${media.sm} { display: inline-flex; }
`;

/** Tablet icons that phones get from the bottom tab bar / menu instead. */
export const NotOnPhone = styled(IconButton)`
  ${media.sm} { display: none; }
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
