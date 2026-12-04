import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Estimate = styled.p`
  ${textStyle('bodySm')}
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.sm};
  align-items: start;
  margin: 0;
  padding: ${({ theme }) => `${theme.space.sm} ${theme.space.md}`};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textSecondary};

  svg { color: ${({ theme }) => theme.colors.primary}; margin-top: 1px; }
  span { display: grid; }
  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;
