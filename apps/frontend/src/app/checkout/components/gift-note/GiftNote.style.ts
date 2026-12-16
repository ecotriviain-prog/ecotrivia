import styled from 'styled-components';
import { Field } from '@/components';
import { textStyle } from '@/theme';

export const Choice = styled.label<{ $checked: boolean }>`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 2px ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border: 1.5px solid ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.outlineVariant)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $checked }) => ($checked ? theme.colors.primaryContainer : theme.colors.background)};
  cursor: pointer;

  input {
    grid-row: span 2;
    width: 18px;
    height: 18px;
    margin: 2px 0 0;
    accent-color: ${({ theme }) => theme.colors.primary};
  }
  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; }
  span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const MessageField = styled(Field)`
  textarea { min-height: 110px; }
`;

export const Counter = styled.span<{ $low: boolean }>`
  ${textStyle('bodySm')}
  justify-self: end;
  color: ${({ theme, $low }) => ($low ? theme.colors.warning : theme.colors.textMuted)};
`;
