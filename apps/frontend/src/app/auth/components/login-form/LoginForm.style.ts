import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
`;

export const Row = styled.p`
  ${textStyle('bodySm')}
  display: flex;
  justify-content: center;
  gap: 6px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const TextButton = styled.button`
  ${textStyle('labelMd')}
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  text-underline-offset: 3px;

  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;
