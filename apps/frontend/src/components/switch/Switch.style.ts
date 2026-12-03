import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Root = styled.label<{ $disabled: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
  opacity: ${({ $disabled }) => ($disabled ? 0.5 : 1)};

  /* Visually hidden but focusable native checkbox. */
  input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
    margin: 0;
  }

  input:focus-visible + span {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }
`;

export const Track = styled.span<{ $checked: boolean }>`
  position: relative;
  flex-shrink: 0;
  width: 40px;
  height: 22px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.outline)};
  transition: background ${({ theme }) => theme.transition.base};
`;

export const Knob = styled.span<{ $checked: boolean }>`
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  transform: translateX(${({ $checked }) => ($checked ? '18px' : '0')});
  transition: transform ${({ theme }) => theme.transition.base};
`;

export const Label = styled.span`
  ${textStyle('labelLg')}
  color: ${({ theme }) => theme.colors.text};
`;
