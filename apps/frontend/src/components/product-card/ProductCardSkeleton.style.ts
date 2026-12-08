import styled, { css, keyframes } from 'styled-components';

const shimmer = keyframes`
  from { background-position: 150% 0; }
  to { background-position: -50% 0; }
`;

/** A soft light band sweeping across a grey block; still for people who prefer reduced motion. */
const block = css`
  display: block;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: linear-gradient(
    90deg,
    ${({ theme }) => theme.colors.surfaceContainer} 30%,
    ${({ theme }) => theme.colors.surfaceContainerHigh} 50%,
    ${({ theme }) => theme.colors.surfaceContainer} 70%
  );
  background-size: 300% 100%;
  animation: ${shimmer} 1.4s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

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
  ${block}
  aspect-ratio: 1;
  border-radius: 0;
`;

export const Body = styled.span`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.md};

  @container card (max-width: 250px) { padding: ${({ theme }) => theme.space.sm}; }
`;

export const Line = styled.span<{ $width: string; $height?: string }>`
  ${block}
  width: ${({ $width }) => $width};
  height: ${({ $height = '14px' }) => $height};
`;

export const Footer = styled.span`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding-top: ${({ theme }) => theme.space.sm};
`;

export const Pill = styled.span`
  ${block}
  width: 40%;
  height: 40px;
  border-radius: ${({ theme }) => theme.radius.pill};

  @container card (max-width: 250px) { width: 36px; height: 36px; }
`;
