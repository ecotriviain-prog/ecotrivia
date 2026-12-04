import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Review = styled.figure<{ $alt: boolean }>`
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $alt }) => ($alt ? theme.colors.secondaryContainer : theme.colors.tertiaryContainer)};
  color: ${({ theme }) => theme.colors.text};
  min-height: 300px;
`;

export const Stars = styled.div`
  display: flex;
  gap: 2px;
  color: ${({ theme }) => theme.colors.primaryStrong};
`;

export const Quote = styled.blockquote`
  ${textStyle('titleLg')}
  font-weight: 500;
  margin: 0;
  flex: 1;
`;

export const Who = styled.figcaption`
  display: grid;

  strong {
    ${textStyle('titleSm')}
  }
  span {
    ${textStyle('bodySm')}
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;
