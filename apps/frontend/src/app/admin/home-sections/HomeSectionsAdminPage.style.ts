import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Name = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xxs};
  justify-items: start;

  strong {
    ${textStyle('titleSm')}
  }
`;

export const Thumbs = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.xxs};
  margin-top: ${({ theme }) => theme.space.xxs};

  img {
    width: 56px;
    height: 42px;
    object-fit: cover;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.surfaceContainer};
  }
`;

export const Fixed = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.textSecondary};
`;
