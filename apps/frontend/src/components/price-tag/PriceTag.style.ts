import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Wrapper = styled.div`
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Current = styled.strong<{ $size: 'md' | 'lg' }>`
  ${({ $size }) => textStyle($size === 'lg' ? 'headlineMd' : 'titleMd')}
  color: ${({ theme }) => theme.colors.text};
`;

export const Original = styled.s`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Discount = styled.span`
  ${textStyle('labelMd')}
  color: ${({ theme }) => theme.colors.tertiaryStrong};
`;

export const From = styled.span`
  ${textStyle('bodySm')}
  font-weight: 400;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
