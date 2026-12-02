import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Shared by LoginPage and RegisterPage. */
export const Split = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: calc(100vh - ${({ theme }) => theme.layout.headerHeight});

  ${media.md} { grid-template-columns: 1fr; }
`;

export const Showcase = styled.div`
  display: grid;
  align-content: end;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.xxl};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};

  > svg { color: ${({ theme }) => theme.palette.primary[80]}; margin-bottom: auto; }

  ${media.md} { display: none; }
`;

export const ShowcaseTitle = styled.h2`
  ${textStyle('displayMd')}
`;

export const ShowcaseText = styled.p`
  ${textStyle('bodyLg')}
  color: ${({ theme }) => theme.palette.primary[80]};
  max-width: 420px;
`;

export const FormPane = styled.div`
  display: grid;
  place-items: center;
  padding: ${({ theme }) => theme.space.xxl} ${({ theme }) => theme.space.lg};
`;

export const FormCard = styled.div`
  width: 100%;
  max-width: 420px;
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
`;

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
`;

export const Switch = styled.p`
  ${textStyle('bodyMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
`;

export const SwitchLink = styled(Link)`
  ${textStyle('labelLg')}
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  text-underline-offset: 3px;
`;
