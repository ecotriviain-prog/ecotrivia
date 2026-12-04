import styled from 'styled-components';
import { textStyle } from '@/theme';

/** Editable chart: a narrow column of row buttons, then one input per column. */
export const Grid = styled.div<{ $cols: number }>`
  display: grid;
  grid-template-columns: 64px repeat(${({ $cols }) => $cols}, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.xs};
  align-items: center;

  > div {
    display: flex;
    align-items: center;
    gap: 2px;
    min-width: 0;
  }
  > div > input { min-width: 0; flex: 1; }
`;

export const GridActions = styled.div`
  justify-content: flex-start;
`;

export const Preview = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  strong { ${textStyle('titleMd')} }
`;

export const Problems = styled.ul`
  ${textStyle('bodySm')}
  margin: 0;
  padding-left: ${({ theme }) => theme.space.lg};
  color: ${({ theme }) => theme.colors.error};
`;
