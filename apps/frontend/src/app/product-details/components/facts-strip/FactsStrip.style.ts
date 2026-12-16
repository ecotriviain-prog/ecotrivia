import styled from 'styled-components';
import { textStyle } from '@/theme';

/** Up to 3 facts in a row; 4 make 2 × 2. */
const columns = (count: number) => (count === 4 ? 2 : Math.min(count, 3));

export const Strip = styled.dl<{ $count: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $count }) => columns($count)}, minmax(0, 1fr));
  row-gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: ${({ theme }) => theme.space.sm};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.md};

  > div {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    min-width: 0;
    padding: ${({ theme }) => theme.space.sm};
    border-left: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  }
  /* The divider only separates neighbours in a row. */
  > div:nth-child(${({ $count }) => columns($count)}n + 1) { border-left: 0; }
  /* Icon in a soft green circle. */
  svg {
    flex-shrink: 0;
    box-sizing: content-box;
    padding: 8px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.primaryContainer};
    color: ${({ theme }) => theme.colors.primary};
  }
  span { display: grid; min-width: 0; }
  dt { ${textStyle('labelMd')} font-weight: 500; color: ${({ theme }) => theme.colors.textSecondary}; }
  dd { ${textStyle('labelLg')} font-weight: 600; margin: 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }

  /* Phones: icon above the words. */
  @media (max-width: 480px) {
    padding: ${({ theme }) => theme.space.xs};
    svg { padding: 7px; }

    > div {
      flex-direction: column;
      gap: ${({ theme }) => theme.space.xs};
      padding: ${({ theme }) => theme.space.xs};
      text-align: center;
    }
    dd { ${textStyle('labelLg')} }
  }
`;
