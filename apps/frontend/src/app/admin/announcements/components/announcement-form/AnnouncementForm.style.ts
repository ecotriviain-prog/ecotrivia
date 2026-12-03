import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
`;

export const Title = styled.h2`
  ${textStyle('titleLg')}
  color: ${({ theme }) => theme.colors.text};
`;

export const Hint = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Counter = styled.span`
  ${textStyle('bodySm')}
  justify-self: end;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Preview = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.sm};
`;

export const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.sm};
`;
