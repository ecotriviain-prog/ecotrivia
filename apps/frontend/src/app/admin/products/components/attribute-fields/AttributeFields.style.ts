import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Group = styled.fieldset`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  border: 0;

  & + & {
    padding-top: ${({ theme }) => theme.space.md};
    border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  }

  legend {
    ${textStyle('labelLg')}
    padding: 0;
    margin-bottom: 2px;
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const GroupNote = styled.p`
  ${textStyle('bodySm')}
  margin: -4px 0 0;
  color: ${({ theme }) => theme.colors.textMuted};
`;

/** Short fields two to a row; lists take the full width. */
export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};

  & > [data-wide] { grid-column: 1 / -1; }
  [aria-invalid='true'] { border-color: ${({ theme }) => theme.colors.error}; }
`;

export const Unit = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};

  & > span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; white-space: nowrap; }
`;

export const FieldError = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.error};
`;
