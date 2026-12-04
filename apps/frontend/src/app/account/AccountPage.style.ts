import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Wrapper = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xl};
  padding: ${({ theme }) => theme.space.xxl} 0;
`;

export const Profile = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radius.lg};
`;

export const Avatar = styled.div`
  ${textStyle('headlineMd')}
  width: 64px;
  height: 64px;
  display: grid;
  place-items: center;
  background: ${({ theme }) => theme.colors.primaryStrong};
  color: ${({ theme }) => theme.colors.onPrimary};
`;

export const OrderList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
`;

export const OrderRow = styled.li`
  display: grid;
  grid-template-columns: 1fr auto auto auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};

  ${media.sm} { grid-template-columns: 1fr auto; }
`;

export const OrderId = styled.div`
  display: grid;
  gap: 2px;
  strong { ${textStyle('titleSm')} }
  span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Meta = styled.span`
  ${textStyle('bodyMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Total = styled.strong`
  ${textStyle('titleMd')}
`;

/** Delivered orders: a link to review each product. */
export const ReviewLinks = styled.p`
  ${textStyle('bodySm')}
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  margin: 0;
  padding-top: ${({ theme }) => theme.space.sm};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  color: ${({ theme }) => theme.colors.textSecondary};

  a { color: ${({ theme }) => theme.colors.primary}; font-weight: 600; overflow-wrap: anywhere; }
`;
