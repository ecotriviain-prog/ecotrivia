import styled from 'styled-components';

/** At most `$cols` per row (so 5 tiles sit 3 + 2, not 4 + 1); fewer on narrow screens. */
export const Grid = styled.div<{ $cols: number }>`
  --gap: ${({ theme }) => theme.space.md};
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(max(230px, calc((100% - (${({ $cols }) => $cols} - 1) * var(--gap)) / ${({ $cols }) => $cols})), 1fr));
  gap: var(--gap);
`;

export const Item = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  align-content: start;
  padding: ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radius.lg};
`;

export const IconSlot = styled.div`
  margin-bottom: ${({ theme }) => theme.space.xs};
  pointer-events: none;
`;
