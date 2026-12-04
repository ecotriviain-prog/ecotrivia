import styled from 'styled-components';
import { media } from '@/theme';

export const BannerLink = styled.a`
  display: block;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  img {
    display: block;
    width: 100%;
    height: auto;
    transition: transform ${({ theme }) => theme.transition.base};
  }
  &:is(a):hover img {
    transform: scale(1.02);
  }
`;

export const Wide = styled.div<{ $bleed?: boolean }>`
  ${({ $bleed }) => $bleed && 'a, div { border-radius: 0; }'}
`;

export const Tiles = styled.div<{ $count: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $count }) => $count}, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.md};

  ${media.sm} {
    grid-template-columns: 1fr;
    gap: ${({ theme }) => theme.space.sm};
  }
`;
