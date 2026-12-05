import { Link, NavLink as RouterNavLink } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

const SIDEBAR_WIDTH = '272px';

export const Shell = styled.div`
  min-height: 100vh;
  display: grid;
  grid-template-columns: ${SIDEBAR_WIDTH} 1fr;
  background: ${({ theme }) => theme.colors.background};

  ${media.md} { grid-template-columns: minmax(0, 1fr); }
`;

export const Sidebar = styled.aside`
  min-width: 0;
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.surface};
  border-right: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  ${media.md} {
    position: static;
    height: auto;
    border-right: none;
    border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  }
`;

export const Brand = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  text-decoration: none;
`;

export const BrandTitle = styled.span`
  ${textStyle('titleLg')}
  display: grid;
  color: ${({ theme }) => theme.colors.text};
`;

export const Nav = styled.nav`
  display: grid;
  gap: ${({ theme }) => theme.space.xxs};
  align-content: start;
  flex: 1;
  /* Logo and footer stay put; the list scrolls when it is taller than the window. */
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  margin-right: -${({ theme }) => theme.space.sm};
  padding-right: ${({ theme }) => theme.space.sm};

  ${media.md} {
    display: flex;
    overflow-x: auto;
    overflow-y: visible;
    margin-right: 0;
    padding-right: 0;
  }
`;

export const NavLink = styled(RouterNavLink)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  color: ${({ theme }) => theme.colors.textSecondary};
  text-decoration: none;
  transition: background ${({ theme }) => theme.transition.fast};

  &:hover { background: ${({ theme }) => theme.colors.surfaceContainer}; }

  &.active {
    background: ${({ theme }) => theme.colors.primaryContainer};
    color: ${({ theme }) => theme.colors.onPrimaryContainer};
  }

  ${media.md} { flex-shrink: 0; }
`;

export const NavLabel = styled.span`
  ${textStyle('labelLg')}
  display: grid;

  span {
    ${textStyle('bodySm')}
    color: ${({ theme }) => theme.colors.textMuted};

    ${media.md} { display: none; }
  }
`;

export const Footer = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding-top: ${({ theme }) => theme.space.md};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  ${media.md} {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${({ theme }) => theme.space.md};
  }
`;

const footerAction = `
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  background: none;
  border: none;
  cursor: pointer;
  text-decoration: none;
`;

export const FooterLink = styled(Link)`
  ${footerAction}
  ${textStyle('labelLg')}
  color: ${({ theme }) => theme.colors.primary};
`;

export const LogoutButton = styled.button`
  ${footerAction}
  ${textStyle('labelLg')}
  color: ${({ theme }) => theme.colors.textSecondary};

  &:hover { color: ${({ theme }) => theme.colors.error}; }
`;

export const Content = styled.main`
  min-width: 0;
  padding: ${({ theme }) => theme.space.xl} ${({ theme }) => theme.space.xxl};

  ${media.md} { padding: ${({ theme }) => theme.space.lg}; }
`;
