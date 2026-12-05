import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Wrapper = styled.div<{ $compact?: boolean }>`
  display: inline-flex;
  align-items: center;
  border: 1px solid ${({ theme, $compact }) => ($compact ? theme.colors.primary : theme.colors.outline)};
  border-radius: ${({ theme, $compact }) => ($compact ? theme.radius.pill : '0')};
  background: ${({ theme }) => theme.colors.surface};
  overflow: hidden;
`;

export const StepButton = styled.button<{ $compact?: boolean }>`
  width: ${({ $compact }) => ($compact ? '32px' : '40px')};
  height: ${({ $compact }) => ($compact ? '32px' : '40px')};
  display: grid;
  place-items: center;
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast};

  &:hover:not(:disabled) { background: ${({ theme }) => theme.colors.surfaceContainer}; }
  &:disabled { opacity: 0.35; cursor: not-allowed; }
`;

export const Value = styled.span<{ $compact?: boolean }>`
  ${textStyle('titleSm')}
  min-width: ${({ $compact }) => ($compact ? '24px' : '36px')};
  text-align: center;
`;
