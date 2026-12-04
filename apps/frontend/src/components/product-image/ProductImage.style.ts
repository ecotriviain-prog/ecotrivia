import styled from 'styled-components';

export const Placeholder = styled.span`
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  background: ${({ theme }) => theme.colors.secondaryContainer};
  color: ${({ theme }) => theme.colors.secondaryStrong};
`;
