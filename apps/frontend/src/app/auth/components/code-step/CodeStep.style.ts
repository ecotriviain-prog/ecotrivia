import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
`;

export const Note = styled.p`
  ${textStyle('bodyMd')}
  color: ${({ theme }) => theme.colors.textSecondary};

  strong { color: ${({ theme }) => theme.colors.text}; font-weight: 600; word-break: break-all; }
`;

export const Resend = styled.div`
  ${textStyle('bodySm')}
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const LinkButton = styled.button`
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
