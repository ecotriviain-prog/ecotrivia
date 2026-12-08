import styled from 'styled-components';
import { media } from '@/theme';

export const Head = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.sm};
  margin-bottom: ${({ theme }) => theme.space.xl};

  ${media.sm} { justify-items: start; margin-bottom: ${({ theme }) => theme.space.lg}; }
`;

/** Same columns as a real cart line: product | price | quantity | total. */
export const Row = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 120px 180px 120px;
  gap: ${({ theme }) => theme.space.md};
  align-items: start;
  padding: ${({ theme }) => theme.space.lg} 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  > :last-child { justify-self: end; }

  ${media.md} {
    grid-template-columns: minmax(0, 1fr) auto;
    > :nth-child(2), > :nth-child(3) { display: none; }
  }
`;

export const Product = styled.div`
  display: grid;
  grid-template-columns: 80px minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.md};

  > :first-child { aspect-ratio: 1; height: auto; }
  ${media.sm} { grid-template-columns: 64px minmax(0, 1fr); gap: ${({ theme }) => theme.space.sm}; }
`;

export const Lines = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  align-content: start;
`;

export const Summary = styled.div`
  display: grid;
  justify-items: end;
  gap: ${({ theme }) => theme.space.sm};
  padding-top: ${({ theme }) => theme.space.xl};

  > :last-child { width: min(100%, 720px); border-radius: ${({ theme }) => theme.radius.pill}; }
  ${media.sm} { justify-items: center; }
`;
