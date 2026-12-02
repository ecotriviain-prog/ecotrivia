import styled from 'styled-components';
import { media } from '@/theme';

export const Wrapper = styled.div<{ $align: 'left' | 'center' }>`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.lg};
  margin-bottom: ${({ theme }) => theme.space.xl};
  text-align: ${({ $align }) => $align};
  flex-direction: ${({ $align }) => ($align === 'center' ? 'column' : 'row')};
  align-items: ${({ $align }) => ($align === 'center' ? 'center' : 'flex-end')};

  ${media.sm} {
    flex-direction: column;
    align-items: flex-start;
  }
`;

export const Copy = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  max-width: 640px;
`;
