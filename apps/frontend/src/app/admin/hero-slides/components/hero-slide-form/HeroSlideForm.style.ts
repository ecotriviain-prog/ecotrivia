import styled from 'styled-components';

/** Desktop banner wide on the left, phone banner narrow on the right. */
export const Images = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 2.4fr) minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.lg};
  align-items: start;
`;
