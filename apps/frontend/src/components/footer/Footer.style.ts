import { Link } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

export const Wrapper = styled.footer`
  margin-top: ${({ theme }) => theme.space.xxxl};
  background: ${({ theme }) => theme.colors.inverseSurface};
  color: ${({ theme }) => theme.colors.onInverseSurface};
  padding: ${({ theme }) => theme.space.xxxl} 0 ${({ theme }) => theme.space.lg};
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: 2fr repeat(3, 1fr);
  gap: ${({ theme }) => theme.space.xl};

  ${media.md} { grid-template-columns: 1fr 1fr; }
  ${media.sm} { grid-template-columns: 1fr; }
`;

export const Brand = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  align-content: start;
  max-width: 360px;
`;

export const Muted = styled.p`
  ${textStyle('bodyMd')}
  color: ${({ theme }) => theme.palette.neutral[80]};
`;

/** h2: each footer column is its own small section (no skipped heading levels). */
export const ColumnTitle = styled.h2`
  ${textStyle('labelSm')}
  text-transform: uppercase;
  color: ${({ theme }) => theme.palette.secondary[80]};
  margin-bottom: ${({ theme }) => theme.space.md};
`;

export const LinkList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  ${textStyle('bodyMd')}
`;

const footerLinkStyles = css`
  color: ${({ theme }) => theme.palette.neutral[90]};
  transition: color ${({ theme }) => theme.transition.fast};
  &:hover { color: ${({ theme }) => theme.palette.primary[80]}; }
`;

export const FooterLink = styled(Link)`
  ${footerLinkStyles}
`;

/** Looks like a footer link but runs an action (e.g. opens the sign-in modal). */
export const FooterButton = styled.button`
  ${footerLinkStyles}
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
`;

export const Bottom = styled.div`
  margin-top: ${({ theme }) => theme.space.xxl};
  padding-top: ${({ theme }) => theme.space.lg};
  border-top: 1px solid ${({ theme }) => theme.palette.neutral[40]};
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.palette.neutral[70]};
`;
