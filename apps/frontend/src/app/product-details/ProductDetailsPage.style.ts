import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Breadcrumb = styled(Link)`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xxs};
  margin-top: ${({ theme }) => theme.space.lg};
  color: ${({ theme }) => theme.colors.textMuted};
  &:hover { color: ${({ theme }) => theme.colors.primary}; }
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space.xxl};
  padding: ${({ theme }) => theme.space.lg} 0 ${({ theme }) => theme.space.xxl};

  ${media.md} { grid-template-columns: 1fr; gap: ${({ theme }) => theme.space.xl}; }
`;

export const Gallery = styled.div`
  position: relative;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  color: ${({ theme }) => theme.colors.secondaryStrong};
  overflow: hidden;

  img { width: 100%; height: 100%; object-fit: cover; }
`;

export const BadgeSlot = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.space.md};
  left: ${({ theme }) => theme.space.md};
`;

export const Info = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  align-content: start;
`;

export const Divider = styled.hr`
  width: 100%;
  border: none;
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  margin: 0;
`;

export const Stock = styled.p<{ $tone: 'ok' | 'low' | 'out' }>`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  color: ${({ theme, $tone }) =>
    ({ ok: theme.colors.success, low: theme.colors.warning, out: theme.colors.error })[$tone]};
`;

export const BuyRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
`;

export const Notice = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};

  a { text-decoration: underline; font-weight: 600; }
`;

export const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Perks = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: ${({ theme }) => theme.space.sm};

  li {
    ${textStyle('bodyMd')}
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  svg { color: ${({ theme }) => theme.colors.primary}; }
`;
