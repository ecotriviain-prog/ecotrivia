import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Title = styled.h2`
  ${textStyle('titleMd')}
  margin: 0 0 ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.colors.text};
`;

/** PIN field with the Check button inside its border. */
export const Form = styled.form`
  display: flex;
  max-width: 440px;
  padding: 5px;
  border: 1px solid ${({ theme }) => theme.colors.outline};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface};
  overflow: hidden;

  &:focus-within { border-color: ${({ theme }) => theme.colors.primary}; box-shadow: 0 0 0 1px ${({ theme }) => theme.colors.primary}; }

  input {
    ${textStyle('bodyMd')}
    flex: 1;
    min-width: 0;
    min-height: 44px;
    padding: 0 ${({ theme }) => theme.space.md};
    border: none;
    background: none;
    color: ${({ theme }) => theme.colors.text};
    outline: none;
  }
  button {
    ${textStyle('labelLg')}
    padding: 0 ${({ theme }) => theme.space.lg};
    border: none;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
    text-transform: uppercase;
    letter-spacing: 0.04em;
    cursor: pointer;
  }
  button:hover { background: ${({ theme }) => theme.colors.primaryStrong}; }
  button:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: -3px; }
`;

export const Result = styled.p<{ $error: boolean }>`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.xs};
  margin: ${({ theme }) => theme.space.xs} 0 0;
  color: ${({ theme, $error }) => ($error ? theme.colors.error : theme.colors.textSecondary)};

  &:empty { display: none; }
  svg { flex-shrink: 0; margin-top: 2px; color: ${({ theme, $error }) => ($error ? theme.colors.error : theme.colors.primary)}; }
  strong { color: ${({ theme }) => theme.colors.text}; }
`;
