import styled, { keyframes } from 'styled-components';

export type StatusTone = 'info' | 'error' | 'success';

export const Wrapper = styled.div`
  padding: ${({ theme }) => theme.space.xxxl} ${({ theme }) => theme.space.lg};
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.md};
  text-align: center;
`;

export const IconCircle = styled.div<{ $tone: StatusTone }>`
  width: 64px;
  height: 64px;
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $tone }) =>
    ({ info: theme.colors.secondaryContainer, error: theme.colors.errorContainer, success: theme.colors.primaryContainer })[$tone]};
  color: ${({ theme, $tone }) =>
    ({ info: theme.colors.secondaryStrong, error: theme.colors.error, success: theme.colors.primary })[$tone]};
`;

export const Content = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  max-width: 480px;
`;

const spin = keyframes`to { transform: rotate(360deg); }`;

export const Spinner = styled.span`
  width: 32px;
  height: 32px;
  border: 3px solid ${({ theme }) => theme.colors.surfaceContainerHigh};
  border-top-color: ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radius.pill};
  animation: ${spin} 0.8s linear infinite;
`;
