import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Wrapper = styled.div`
  display: inline-flex;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.colors.outline};
  background: ${({ theme }) => theme.colors.surface};
`;

export const StepButton = styled.button`
  width: 40px;
  height: 40px;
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

export const Value = styled.span`
  ${textStyle('titleSm')}
  min-width: 36px;
  text-align: center;
`;
