import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  max-width: 320px;
  margin-top: ${({ theme }) => theme.space.xs};
`;

export const Label = styled.label`
  ${textStyle('labelLg')}
  color: ${({ theme }) => theme.palette.neutral[90]};
`;

/** Email box with the arrow button inside its right edge. */
export const Field = styled.div`
  display: flex;
  align-items: stretch;
  min-height: 48px;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.palette.neutral[30]};
  overflow: hidden;

  &:focus-within { outline: 2px solid ${({ theme }) => theme.palette.primary[80]}; outline-offset: 2px; }

  input {
    ${textStyle('bodyMd')}
    flex: 1;
    min-width: 0;
    padding: 0 ${({ theme }) => theme.space.md};
    border: 0;
    background: transparent;
    color: ${({ theme }) => theme.palette.neutral[95]};

    &::placeholder { color: ${({ theme }) => theme.palette.neutral[70]}; }
    &:focus { outline: none; }
  }

  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    flex-shrink: 0;
    border: 0;
    border-left: 1px solid ${({ theme }) => theme.palette.neutral[40]};
    background: transparent;
    color: ${({ theme }) => theme.palette.neutral[95]};
    cursor: pointer;

    &:hover:not(:disabled) { color: ${({ theme }) => theme.palette.primary[80]}; }
    &:disabled { opacity: 0.6; cursor: default; }
  }
`;

export const Message = styled.p<{ $error?: boolean }>`
  ${textStyle('bodySm')}
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  color: ${({ theme, $error }) => ($error ? theme.palette.error[90] : theme.palette.primary[80])};
`;
