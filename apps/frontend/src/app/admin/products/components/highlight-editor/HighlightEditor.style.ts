import styled from 'styled-components';

export const List = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0 0 ${({ theme }) => theme.space.sm};
  padding: 0;
  list-style: none;
`;

export const Row = styled.li`
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr) auto;
  gap: ${({ theme }) => theme.space.xs};
  align-items: center;

  input[aria-invalid='true'] { border-color: ${({ theme }) => theme.colors.error}; }
`;

export const RowTools = styled.div`
  display: flex;
  gap: 2px;
`;
