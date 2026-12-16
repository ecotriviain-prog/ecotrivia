import styled from 'styled-components';
import { media } from '@/theme';

/** Above the corner leaves. */
export const Page = styled.div`
  position: relative;
  z-index: 1;
  display: grid;
  gap: ${({ theme }) => theme.space.xl};
  padding: ${({ theme }) => theme.space.lg} 0 ${({ theme }) => theme.space.xxl};

  ${media.md} { gap: ${({ theme }) => theme.space.lg}; }
  ${media.sm} { padding-top: ${({ theme }) => theme.space.md}; }
`;

export const Body = styled.div`
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.xl};
  align-items: start;

  ${media.md} { grid-template-columns: minmax(0, 1fr); gap: ${({ theme }) => theme.space.lg}; }
`;

/** Menu card; it stays in view while a long section scrolls. */
export const Aside = styled.aside`
  position: sticky;
  top: calc(${({ theme }) => theme.layout.headerTotalHeight} + ${({ theme }) => theme.space.md});
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.md};

  ${media.md} { position: static; padding: 0; border: none; background: none; box-shadow: none; }
`;

export const Main = styled.main`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.lg};
  min-width: 0;
`;
