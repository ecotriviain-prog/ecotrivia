import styled from 'styled-components';
import { media } from '@/theme';

export const Layout = styled.div`
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: ${({ theme }) => theme.space.xl};
  padding: ${({ theme }) => theme.space.xxl} 0;

  ${media.md} { grid-template-columns: 1fr; gap: ${({ theme }) => theme.space.lg}; }
`;

export const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.md};
  margin-bottom: ${({ theme }) => theme.space.lg};
`;

export const TitleBlock = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xxs};
`;

export const Controls = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.sm};
  flex-wrap: wrap;

  > :first-child { min-width: 240px; }
  > select { width: auto; }
`;

export const Pagination = styled.nav`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  margin-top: ${({ theme }) => theme.space.xl};
`;
