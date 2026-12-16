import styled from 'styled-components';
import { ProductGrid } from '@/components';

/** The shop's product grid, as a list. Columns fit the account area's narrower width. */
export const Grid = styled(ProductGrid).attrs({ as: 'ul' })`
  list-style: none;
  margin: 0;
  padding: 0;
`;
