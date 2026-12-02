import { Link } from 'react-router-dom';
import styled from 'styled-components';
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

export const BrandName = styled.p`
  ${textStyle('headlineSm')}
  color: ${({ theme }) => theme.palette.primary[80]};
`;

export const Muted = styled.p`
  ${textStyle('bodyMd')}
  color: ${({ theme }) => theme.palette.neutral[80]};
`;

export const ColumnTitle = styled.h4`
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

export const FooterLink = styled(Link)`
  color: ${({ theme }) => theme.palette.neutral[90]};
  transition: color ${({ theme }) => theme.transition.fast};
  &:hover { color: ${({ theme }) => theme.palette.primary[80]}; }
`;

export const Bottom = styled.div`
  margin-top: ${({ theme }) => theme.space.xxl};
  padding-top: ${({ theme }) => theme.space.lg};
  border-top: 1px solid ${({ theme }) => theme.palette.neutral[40]};
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.palette.neutral[70]};
`;
