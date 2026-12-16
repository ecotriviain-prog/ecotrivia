import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { textStyle } from '@/theme';

export const OrderId = styled.div`
  display: grid;
  gap: 2px;

  a {
    ${textStyle('titleSm')}
    font-variant-numeric: tabular-nums;
    color: ${({ theme }) => theme.colors.text};
    text-decoration: none;
    &:hover { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
  }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Customer = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; overflow-wrap: anywhere; }
`;

export const Money = styled.span`
  ${textStyle('titleSm')}
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.text};
`;

export const Pager = styled.nav`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.sm};
  ${textStyle('labelMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Count = styled.span`
  ${textStyle('labelSm')}
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const GiftTag = styled.span`
  ${textStyle('labelSm')}
  display: inline-flex;
  align-items: center;
  gap: 4px;
  justify-self: start;
  width: fit-content;
  padding: 2px 8px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.tertiaryContainer};
  color: ${({ theme }) => theme.colors.onTertiaryContainer};
`;

export const PaymentCell = styled.div`
  display: grid;
  justify-items: start;
  gap: 4px;
`;

/** "Needs refund": a filter of its own, in the error colour so it stands out while anything waits. */
export const NeedsRefund = styled.button`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 14px;
  border: 1.5px solid ${({ theme }) => theme.colors.error};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.error};
  font-weight: 600;
  cursor: pointer;
  &[aria-pressed='true'] { background: ${({ theme }) => theme.colors.errorContainer}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

/** To the returns list; stands out (tertiary) while requests wait for an answer. */
export const ReturnsLink = styled(Link)<{ $waiting: boolean }>`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 14px;
  border: 1.5px solid ${({ theme, $waiting }) => ($waiting ? theme.colors.tertiary : theme.colors.outline)};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $waiting }) => ($waiting ? theme.colors.tertiaryContainer : theme.colors.surface)};
  color: ${({ theme, $waiting }) => ($waiting ? theme.colors.onTertiaryContainer : theme.colors.textSecondary)};
  font-weight: 600;
  text-decoration: none;
  &:hover { border-color: ${({ theme }) => theme.colors.primary}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;
