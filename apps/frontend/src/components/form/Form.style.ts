import styled, { css } from 'styled-components';
import { textStyle } from '@/theme';

const fieldBase = css`
  ${textStyle('bodyMd')}
  width: 100%;
  min-height: 46px;
  padding: 0 ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border: 1px solid ${({ theme }) => theme.colors.outline};
  border-radius: ${({ theme }) => theme.radius.none};
  color: ${({ theme }) => theme.colors.text};
  transition: border-color ${({ theme }) => theme.transition.fast}, background ${({ theme }) => theme.transition.fast};

  &::placeholder { color: ${({ theme }) => theme.colors.textMuted}; }
  &:hover { border-color: ${({ theme }) => theme.colors.outlineStrong}; }
  &:focus {
    outline: none;
    background: ${({ theme }) => theme.colors.surface};
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.colors.primary};
  }
`;

export const Field = styled.label`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  ${textStyle('labelLg')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Input = styled.input`
  ${fieldBase}
`;

export const Select = styled.select`
  ${fieldBase}
  cursor: pointer;
  padding-right: ${({ theme }) => theme.space.xl};
`;

export const TextArea = styled.textarea`
  ${fieldBase}
  min-height: 120px;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  resize: vertical;
`;

export const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.space.md};
`;

export const FormError = styled.p`
  ${textStyle('bodySm')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.errorContainer};
  color: ${({ theme }) => theme.colors.error};
`;

export const RadioCard = styled.label<{ $checked: boolean }>`
  ${textStyle('labelLg')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  cursor: pointer;
  border: 1px solid ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.outline)};
  background: ${({ theme, $checked }) => ($checked ? theme.colors.primaryContainer : theme.colors.surfaceContainer)};
  color: ${({ theme }) => theme.colors.text};
  transition: background ${({ theme }) => theme.transition.fast}, border-color ${({ theme }) => theme.transition.fast};

  input { accent-color: ${({ theme }) => theme.colors.primary}; margin: 0; }
`;
