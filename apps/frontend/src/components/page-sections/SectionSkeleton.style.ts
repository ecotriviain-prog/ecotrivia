import styled from 'styled-components';

/** Stand-in for a section heading, centred like the real one. */
export const TitleBar = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  margin-bottom: ${({ theme }) => theme.space.lg};
`;
