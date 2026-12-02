import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Wrapper = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Stars = styled.span`
  display: inline-flex;
  gap: 1px;
`;

export const Star = styled.span<{ $on: boolean }>`
  color: ${({ theme, $on }) => ($on ? theme.colors.rating : theme.colors.outline)};
  display: inline-flex;
`;

export const Value = styled.span`
  ${textStyle('labelMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;
