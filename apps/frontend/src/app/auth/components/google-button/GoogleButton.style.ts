import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Button = styled.button`
  ${textStyle('labelLg')}
  position: relative;
  width: 100%;
  min-height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.sm};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.outline};
  border-radius: ${({ theme }) => theme.radius.none};
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast}, border-color ${({ theme }) => theme.transition.fast};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.surfaceContainer};
    border-color: ${({ theme }) => theme.colors.outlineStrong};
  }

  &:disabled {
    cursor: not-allowed;
    color: ${({ theme }) => theme.colors.textMuted};

    svg { opacity: 0.55; }
  }
`;

export const Soon = styled.span`
  ${textStyle('labelSm')}
  padding: 2px 8px;
  text-transform: uppercase;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  color: ${({ theme }) => theme.colors.onSecondaryContainer};
`;
