import { NavLink } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

export const Nav = styled.nav`
  display: grid;
  gap: 4px;

  /* Phones and tablets: one row of pills that scrolls sideways. */
  ${media.md} {
    display: flex;
    gap: ${({ theme }) => theme.space.xs};
    min-width: 0;
    padding: 2px 0 6px;
    overflow-x: auto;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
  }
`;

const row = css`
  ${textStyle('titleMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  min-height: 52px;
  padding: 0 ${({ theme }) => theme.space.md};
  border: none;
  border-radius: ${({ theme }) => theme.radius.md};
  background: none;
  color: ${({ theme }) => theme.colors.text};
  font-weight: 500;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast}, color ${({ theme }) => theme.transition.fast};

  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  &:hover { background: ${({ theme }) => theme.colors.surfaceContainer}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  ${media.md} {
    ${textStyle('labelLg')}
    flex-shrink: 0;
    gap: ${({ theme }) => theme.space.xs};
    min-height: 42px;
    padding: 0 ${({ theme }) => theme.space.md};
    border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.surface};
    white-space: nowrap;
    svg { width: 18px; height: 18px; }
  }
`;

/** The open section is filled in soft green. */
export const Item = styled(NavLink)`
  ${row}

  &.active {
    background: ${({ theme }) => theme.colors.primaryContainer};
    color: ${({ theme }) => theme.colors.onPrimaryContainer};
    font-weight: 700;
  }
  ${media.md} {
    &.active {
      border-color: ${({ theme }) => theme.colors.primaryStrong};
      background: ${({ theme }) => theme.colors.primaryStrong};
      color: ${({ theme }) => theme.colors.onPrimary};
      svg { color: inherit; }
    }
  }
`;

export const LogoutButton = styled.button`
  ${row}
`;
