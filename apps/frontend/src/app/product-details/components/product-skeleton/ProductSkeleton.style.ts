import styled from 'styled-components';
import { Skeleton } from '@/components/skeleton';
import { media } from '@/theme';

export const Photos = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
`;

/** The big square photo. */
export const Photo = styled(Skeleton)`
  aspect-ratio: 1;
  height: auto;
  border-radius: ${({ theme }) => theme.radius.lg};
`;

export const Thumbs = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};

  > * { aspect-ratio: 1; height: auto; }
  ${media.sm} { display: none; }
`;

export const Lines = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
`;

/** Option pills (sizes, planters). */
export const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm};

  > * { border-radius: ${({ theme }) => theme.radius.pill}; }
`;

export const Buttons = styled.div`
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.sm};

  > * { border-radius: ${({ theme }) => theme.radius.pill}; }
`;
