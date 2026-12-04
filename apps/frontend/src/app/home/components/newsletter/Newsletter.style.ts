import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Box = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: ${({ theme }) => theme.space.xl};
  padding: ${({ theme }) => theme.space.xxl};
  background: ${({ theme }) => theme.colors.primaryStrong};
  border-radius: ${({ theme }) => theme.radius.lg};
  color: ${({ theme }) => theme.colors.onPrimary};

  ${media.md} {
    grid-template-columns: 1fr;
    padding: ${({ theme }) => theme.space.xl};
  }
`;

export const Title = styled.h2`
  ${textStyle('headlineLg')}
  margin-bottom: ${({ theme }) => theme.space.xs};
`;

export const Subtitle = styled.p`
  ${textStyle('bodyLg')}
  color: ${({ theme }) => theme.palette.primary[80]};
`;

export const Form = styled.form`
  display: flex;
  gap: ${({ theme }) => theme.space.xs};

  ${media.sm} { flex-direction: column; }
`;

export const EmailInput = styled.input`
  ${textStyle('bodyMd')}
  flex: 1;
  min-height: 52px;
  padding: 0 ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme }) => theme.palette.primary[40]};
  border-radius: ${({ theme }) => theme.radius.none};
  background: ${({ theme }) => theme.palette.primary[10]};
  color: ${({ theme }) => theme.colors.onPrimary};

  &::placeholder { color: ${({ theme }) => theme.palette.primary[70]}; }
  &:focus { outline: none; border-color: ${({ theme }) => theme.palette.primary[80]}; }
`;

export const Thanks = styled.p`
  ${textStyle('titleMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.palette.primary[80]};
`;

export const Problem = styled.p`
  ${textStyle('bodySm')}
  display: flex;
  align-items: center;
  gap: 6px;
  margin: ${({ theme }) => theme.space.xs} 0 0;
  color: ${({ theme }) => theme.palette.error[90]};
`;
