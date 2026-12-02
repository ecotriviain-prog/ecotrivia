import { Link, NavLink } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: ${({ theme }) => theme.zIndex.header};
  background: ${({ theme }) => theme.colors.background}EB;
  backdrop-filter: blur(10px);
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

export const Inner = styled.div`
  height: ${({ theme }) => theme.layout.headerHeight};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};
`;

export const Logo = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  ${textStyle('headlineSm')}
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  white-space: nowrap;
`;

export const LogoMark = styled.span`
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  background: ${({ theme }) => theme.colors.primaryStrong};
  color: ${({ theme }) => theme.colors.onPrimary};
`;

export const Nav = styled.nav`
  display: flex;
  gap: ${({ theme }) => theme.space.xxs};

  ${media.md} { display: none; }
`;

export const NavItem = styled(Link)`
  ${textStyle('labelLg')}
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  border-bottom: 2px solid transparent;
  transition: color ${({ theme }) => theme.transition.fast}, border-color ${({ theme }) => theme.transition.fast};

  &:hover { color: ${({ theme }) => theme.colors.primary}; }
  &.active {
    color: ${({ theme }) => theme.colors.primary};
    border-bottom-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const SearchForm = styled.form`
  flex: 1;
  max-width: 360px;
  margin-left: auto;

  ${media.sm} { display: none; }
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;

  /* The search form normally pushes actions right; when it's hidden, do it here. */
  ${media.sm} { margin-left: auto; }
`;
