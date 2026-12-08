import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

/** A slim full-width bar between the hero and the category band. */
export const Band = styled.section`
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

/**
 * The promises in one centred row, split by thin lines. On phones, three or four
 * fold into two columns; one or two stay side by side.
 */
export const Strip = styled.ul<{ $count: number }>`
  list-style: none;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space.sm} 0;
  display: flex;
  justify-content: center;
  align-items: center;

  ${media.sm} {
    ${({ $count }) => $count > 2 && css`
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      row-gap: ${({ theme }) => theme.space.sm};
    `}
  }
`;

export const Item = styled.li`
  ${textStyle('titleSm')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 0;
  padding: 0 ${({ theme }) => theme.space.xl};
  color: ${({ theme }) => theme.colors.text};

  & + & { border-left: 1px solid ${({ theme }) => theme.colors.outline}; }

  ${media.md} { padding: 0 ${({ theme }) => theme.space.md}; }

  ${media.sm} {
    ${textStyle('labelMd')}
    gap: ${({ theme }) => theme.space.xs};
    padding: 0 ${({ theme }) => theme.space.sm};
    /* In two columns, only the right-hand item gets a divider. */
    &:nth-child(odd) { border-left: none; }
  }
`;

export const Badge = styled.span`
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.tertiaryContainer};
  color: ${({ theme }) => theme.colors.tertiaryStrong};

  ${media.sm} {
    width: 32px;
    height: 32px;
  }
`;
