import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Strip = styled.ul<{ $count: number }>`
  list-style: none;
  margin: ${({ theme }) => theme.space.md} 0 0;
  padding: ${({ theme }) => theme.space.md};
  display: grid;
  grid-template-columns: repeat(${({ $count }) => $count}, minmax(0, 1fr));
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.tertiaryContainer};
  color: ${({ theme }) => theme.colors.onTertiaryContainer};

  ${media.sm} {
    grid-template-columns: repeat(${({ $count }) => Math.min($count, 2)}, minmax(0, 1fr));
    row-gap: ${({ theme }) => theme.space.md};
    padding: ${({ theme }) => theme.space.sm};
  }
`;

export const Item = styled.li`
  ${textStyle('titleSm')}
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: 0 ${({ theme }) => theme.space.sm};
  text-align: center;

  & + & {
    border-left: 1px solid ${({ theme }) => theme.colors.outline};
  }

  ${media.sm} {
    ${textStyle('labelMd')}
    &:nth-child(odd) {
      border-left: none;
    }
  }
`;

export const Badge = styled.span`
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.primaryStrong};

  ${media.sm} {
    width: 44px;
    height: 44px;
  }
`;
