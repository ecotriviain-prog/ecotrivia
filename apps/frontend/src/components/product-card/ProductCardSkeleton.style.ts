import styled from 'styled-components';
import { Skeleton, skeletonBlock } from '../skeleton';

/** Same frame as ProductCard, so the grid doesn't shift when the real cards arrive. */
export const Shell = styled.div`
  container: card / inline-size;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
`;

export const Photo = styled.span`
  ${skeletonBlock}
  aspect-ratio: 1;
  border-radius: 0;
`;

export const Body = styled.span`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.md};

  @container card (max-width: 250px) { padding: ${({ theme }) => theme.space.sm}; }
`;

export const Line = Skeleton;

export const Footer = styled.span`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding-top: ${({ theme }) => theme.space.sm};
`;

export const Pill = styled.span`
  ${skeletonBlock}
  width: 40%;
  height: 40px;
  border-radius: ${({ theme }) => theme.radius.pill};

  @container card (max-width: 250px) { width: 36px; height: 36px; }
`;
