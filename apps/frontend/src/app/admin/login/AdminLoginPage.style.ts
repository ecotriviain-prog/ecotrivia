import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Body = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.xl};
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const Badge = styled.span`
  ${textStyle('labelSm')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  text-transform: uppercase;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};
`;

export const Heading = styled.h1`
  ${textStyle('headlineMd')}
  color: ${({ theme }) => theme.colors.text};
`;

export const Subheading = styled.p`
  ${textStyle('bodyMd')}
  margin-top: ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.colors.textSecondary};

  strong { color: ${({ theme }) => theme.colors.text}; font-weight: 600; }
`;

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.md};

  &[hidden] { display: none; }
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

export const Footnote = styled.p`
  ${textStyle('bodySm')}
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding-top: ${({ theme }) => theme.space.md};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const BackLink = styled(Link)`
  ${textStyle('labelMd')}
  justify-self: center;
  margin-top: -${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.textSecondary};

  &:hover { color: ${({ theme }) => theme.colors.primary}; }
`;
