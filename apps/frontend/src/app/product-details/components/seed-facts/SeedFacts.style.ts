import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Strip = styled.dl`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr));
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
  }
  > div + div { border-left: 1px solid ${({ theme }) => theme.colors.secondaryContainerHover}; }
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  span { display: grid; min-width: 0; }
  dt { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  dd { ${textStyle('titleSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }

  /* Phones: still side by side, icon above the words. */
  @media (max-width: 480px) {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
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
