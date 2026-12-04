import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Link = styled.button`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  justify-self: start;
  min-height: 44px;
  padding: 0;
  border: none;
  background: none;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
`;

export const Sheet = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.xl};
  ${media.sm} { padding: ${({ theme }) => `${theme.space.lg} ${theme.space.md}`}; }
`;

export const Title = styled.h2`
  ${textStyle('headlineSm')}
  margin: 0;
  padding-right: ${({ theme }) => theme.space.xl};
`;
