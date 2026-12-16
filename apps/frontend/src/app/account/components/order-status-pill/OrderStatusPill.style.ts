import styled, { css } from 'styled-components';
import { textStyle } from '@/theme';
import type { OrderStage } from '../../orderProgress';

export const Pill = styled.span<{ $stage: OrderStage }>`
  ${textStyle('labelMd')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-weight: 700;
  white-space: nowrap;

  &::before {
    content: '';
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
  }

  ${({ theme, $stage }) => {
    const c = theme.colors;
    switch ($stage) {
      case 'delivered':
        return css`background: ${c.primaryContainer}; color: ${c.primaryStrong};`;
      case 'cancelled':
        return css`background: ${c.errorContainer}; color: ${c.error};`;
      case 'payment':
        return css`background: ${c.tertiaryContainer}; color: ${c.tertiaryDeep};`;
      default:
        return css`background: ${c.secondaryContainer}; color: ${c.onSecondaryContainer};`;
    }
  }}
`;
