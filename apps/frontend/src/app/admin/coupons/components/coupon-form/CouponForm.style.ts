import styled from 'styled-components';
import { textStyle } from '@/theme';

/** "10% off: on items worth ₹1,000 the shopper pays ₹900…" */
export const Example = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  padding: ${({ theme }) => `${theme.space.sm} ${theme.space.md}`};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.textSecondary};
`;
