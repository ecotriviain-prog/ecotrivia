import styled, { keyframes } from 'styled-components';
import { media } from '@/theme';

const slide = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`;

export const Viewport = styled.div`
  overflow: hidden;
  mask-image: linear-gradient(to right, transparent, #000 6%, #000 94%, transparent);
`;

export const Belt = styled.ul<{ $count: number }>`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  width: max-content;
  animation: ${slide} ${({ $count }) => $count * 4}s linear infinite;

  &:hover {
    animation-play-state: paused;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    flex-wrap: wrap;
    width: auto;
    justify-content: center;
    li[aria-hidden] {
      display: none;
    }
  }
`;

export const Logo = styled.li`
  flex: none;
  width: 200px;
  padding: 0 ${({ theme }) => theme.space.lg};

  img {
    width: 100%;
    height: auto;
    display: block;
  }

  ${media.sm} {
    width: 140px;
    padding: 0 ${({ theme }) => theme.space.md};
  }
`;
