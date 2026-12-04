import styled from 'styled-components';

export const List = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0 0 ${({ theme }) => theme.space.sm};
  padding: 0;
  list-style: none;
`;

export const Item = styled.li`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.sm};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};

  [aria-invalid='true'] { border-color: ${({ theme }) => theme.colors.error}; }
`;

export const Boxes = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Tools = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;
