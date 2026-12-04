import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Panel = styled.aside`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  align-self: start;
  position: sticky;
  top: calc(${({ theme }) => theme.layout.headerTotalHeight} + ${({ theme }) => theme.space.lg});
  padding: ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radius.lg};

  ${media.md} { position: static; }
`;

export const Row = styled.div`
  ${textStyle('bodyMd')}
  display: flex;
  justify-content: space-between;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const DiscountRow = styled(Row)`
  color: ${({ theme }) => theme.colors.primary};
  gap: ${({ theme }) => theme.space.sm};

  span:first-child { overflow-wrap: anywhere; }
  span:last-child { white-space: nowrap; }
`;

export const TotalRow = styled(Row)`
  ${textStyle('titleLg')}
  color: ${({ theme }) => theme.colors.text};
  padding-top: ${({ theme }) => theme.space.md};
  border-top: 1px solid ${({ theme }) => theme.colors.outline};
`;

export const ShippingHint = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.primary};
`;
