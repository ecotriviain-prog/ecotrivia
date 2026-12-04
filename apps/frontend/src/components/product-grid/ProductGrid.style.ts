import styled from 'styled-components';
import { media } from '@/theme';

/** Product cards: as many 220px+ columns as fit; always two side by side on phones. */
export const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: ${({ theme }) => theme.space.lg};

  ${media.sm} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${({ theme }) => theme.space.sm};
  }
`;
