import styled, { keyframes } from 'styled-components';
import { media } from '@/theme';

const rise = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
`;

/**
 * Product cards: as many 220px+ columns as fit; always two side by side on phones.
 * Cards rise in as they appear (first load, "load more", a new filter), a row at a time.
 */
export const ProductGrid = styled.div`
  > * { animation: ${rise} 420ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
  > *:nth-child(4n + 2) { animation-delay: 50ms; }
  > *:nth-child(4n + 3) { animation-delay: 100ms; }
  > *:nth-child(4n + 4) { animation-delay: 150ms; }
  @media (prefers-reduced-motion: reduce) { > * { animation: none; } }

  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: ${({ theme }) => theme.space.lg};

  ${media.sm} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${({ theme }) => theme.space.sm};
  }
`;
