import styled, { css, keyframes } from 'styled-components';

const shimmer = keyframes`
  from { background-position: 150% 0; }
  to { background-position: -50% 0; }
`;

/** Grey loading block with a soft light band sweeping across; still for people who prefer reduced motion. */
export const skeletonBlock = css`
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

/** A loading placeholder of a given size, e.g. <Skeleton $width="60%" $height="20px" />. */
export const Skeleton = styled.span<{ $width?: string; $height?: string }>`
  ${skeletonBlock}
  width: ${({ $width = '100%' }) => $width};
  height: ${({ $height = '14px' }) => $height};
`;
