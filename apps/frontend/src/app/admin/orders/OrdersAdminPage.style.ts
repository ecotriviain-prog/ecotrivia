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
