import styled from 'styled-components';
import { Skeleton } from '@/components/skeleton';
import { textStyle } from '@/theme';

export const Wrapper = styled.div`
  max-width: 640px;
  margin: ${({ theme }) => theme.space.xxl} auto;
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  justify-items: center;
  text-align: center;
`;

/** Green tick when placed or paid; a quieter box while waiting for payment or when cancelled. */
export const CheckMark = styled.div<{ $muted?: boolean }>`
  width: 80px;
  height: 80px;
  display: grid;
  place-items: center;
  background: ${({ theme, $muted }) => ($muted ? theme.colors.surfaceContainerHigh : theme.colors.primaryStrong)};
  color: ${({ theme, $muted }) => ($muted ? theme.colors.text : theme.colors.onPrimary)};
`;

export const PayProblem = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  color: ${({ theme }) => theme.colors.error};
`;

export const Receipt = styled.dl`
  width: 100%;
  margin: 0;
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radius.lg};
  text-align: left;

  div { display: flex; justify-content: space-between; gap: ${({ theme }) => theme.space.md}; }
  dt { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textMuted}; }
  dd { ${textStyle('titleSm')} margin: 0; }
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${({ theme }) => theme.space.sm};
`;

/** The receipt panel's place while the order loads. */
export const ReceiptSkeleton = styled(Skeleton)`
  width: 100%;
  border-radius: ${({ theme }) => theme.radius.lg};
`;
