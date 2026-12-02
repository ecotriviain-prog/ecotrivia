import styled from 'styled-components';
import { media } from '@/theme';

/** Two-column page shell shared by cart and checkout. */
export const Layout = styled.div`
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: ${({ theme }) => theme.space.xxl};
  padding: ${({ theme }) => theme.space.xxl} 0;

  > h1 { grid-column: 1 / -1; }

  ${media.md} { grid-template-columns: 1fr; gap: ${({ theme }) => theme.space.xl}; }
`;

export const Lines = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

export const ErrorSlot = styled.div`
  margin-top: ${({ theme }) => theme.space.md};
`;
