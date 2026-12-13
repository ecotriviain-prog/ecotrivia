import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
`;

export const Intro = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.xs} 0 ${({ theme }) => theme.space.sm};
  text-align: center;

  p { ${textStyle('bodyMd')} margin: 0; max-width: 32ch; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Badge = styled.span`
  width: 64px;
  height: 64px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.primary};
`;

export const Current = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.textSecondary};

  svg { flex-shrink: 0; margin-top: 3px; color: ${({ theme }) => theme.colors.primary}; }
  strong { color: ${({ theme }) => theme.colors.text}; font-weight: 600; }
`;

export const Note = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.error};
`;

/** A line with "or enter a PIN code" in the middle. */
export const Or = styled.div`
  ${textStyle('labelMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  margin: ${({ theme }) => theme.space.xs} 0 0;
  color: ${({ theme }) => theme.colors.textMuted};

  &::before, &::after { content: ''; flex: 1; height: 1px; background: ${({ theme }) => theme.colors.outlineVariant}; }
`;

export const PinForm = styled.form`
  display: flex;
  gap: ${({ theme }) => theme.space.xs};

  input {
    ${textStyle('bodyLg')}
    flex: 1;
    min-width: 0;
    height: 48px;
    padding: 0 ${({ theme }) => theme.space.md};
    border: 1px solid ${({ theme }) => theme.colors.outline};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    letter-spacing: 0.08em;

    &:focus { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: -1px; }
    &[aria-invalid='true'] { border-color: ${({ theme }) => theme.colors.error}; }
  }
  button {
    ${textStyle('labelLg')}
    height: 48px;
    padding: 0 ${({ theme }) => theme.space.lg};
    border: 1.5px solid ${({ theme }) => theme.colors.primary};
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 700;
    cursor: pointer;

    &:disabled { opacity: 0.5; cursor: not-allowed; }
  }
`;

export const Later = styled.button`
  ${textStyle('labelLg')}
  align-self: center;
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-decoration: underline;
  cursor: pointer;
`;
