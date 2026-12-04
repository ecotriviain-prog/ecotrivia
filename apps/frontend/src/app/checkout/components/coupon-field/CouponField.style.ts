import styled from 'styled-components';
import { textStyle } from '@/theme';

export const ToggleButton = styled.button`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  justify-self: start;
  min-height: 44px;
  padding: 0;
  border: none;
  background: none;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
`;

export const Box = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
`;

/** Input and Apply side by side; the input shrinks first on narrow phones. */
export const Entry = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: ${({ theme }) => theme.space.sm};

  input { min-width: 0; text-transform: uppercase; }
  input::placeholder { text-transform: none; }
`;

export const Problem = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.error};
`;

export const Applied = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => `${theme.space.xs} ${theme.space.xs} ${theme.space.xs} ${theme.space.md}`};
  border: 1px dashed ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.primary};
`;

export const AppliedText = styled.span`
  ${textStyle('bodyMd')}
  display: grid;
  color: ${({ theme }) => theme.colors.text};
  overflow-wrap: anywhere;

  strong { ${textStyle('labelLg')} letter-spacing: 0.04em; }

  small {
    ${textStyle('bodySm')}
    color: ${({ theme }) => theme.colors.primary};
  }
`;
