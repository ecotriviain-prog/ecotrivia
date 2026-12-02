import styled from 'styled-components';

export type ProgressTone = 'primary' | 'secondary' | 'tertiary';

export const Track = styled.div`
  width: 100%;
  height: 8px;
  background: ${({ theme }) => theme.colors.surfaceContainerHigh};
  overflow: hidden;
`;

export const Fill = styled.div<{ $value: number; $tone: ProgressTone }>`
  height: 100%;
  width: ${({ $value }) => $value}%;
  background: ${({ theme, $tone }) =>
    ({
      primary: theme.colors.primaryStrong,
      secondary: theme.colors.secondaryStrong,
      tertiary: theme.colors.tertiaryDeep,
    })[$tone]};
  transition: width ${({ theme }) => theme.transition.base};
`;
