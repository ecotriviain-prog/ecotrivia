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
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.secondaryContainer};

  > div {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    min-width: 0;
    padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
    border-left: 1px solid ${({ theme }) => theme.colors.secondaryContainerHover};
  }
  /* The divider only separates neighbours in a row. */
  > div:nth-child(${({ $count }) => columns($count)}n + 1) { border-left: 0; }
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  span { display: grid; min-width: 0; }
  dt { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  dd { ${textStyle('titleSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }

  /* Phones: icon above the words. */
  @media (max-width: 480px) {
    padding: ${({ theme }) => theme.space.xs};

    > div {
      flex-direction: column;
      gap: ${({ theme }) => theme.space.xs};
      padding: ${({ theme }) => theme.space.xs};
      text-align: center;
    }
    dd { ${textStyle('labelLg')} }
  }
`;
