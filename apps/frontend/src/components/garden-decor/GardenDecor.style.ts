import styled, { css } from 'styled-components';
import { media } from '@/theme';

/** Fixed behind the page; ignores clicks; off below 1200px where it would crowd the content. */
export const Corners = styled.div`
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;

  ${media.lg} { display: none; }
`;

const AT = {
  tl: css`left: -70px;`,
  // The same branch, mirrored, for the right-hand corner.
  tr: css`right: -80px; transform: scaleX(-1) rotate(8deg);`,
};

export const Corner = styled.img<{ $at: keyof typeof AT }>`
  position: absolute;
  width: 300px;
  height: auto;
  filter: drop-shadow(0 10px 14px rgba(24, 29, 25, 0.12));
  ${({ $at }) => AT[$at]}
`;

/** The band along the bottom of the page. */
export const Ground = styled.div`
  position: relative;
  display: grid;
  place-items: center;
  height: 200px;
  margin-top: ${({ theme }) => theme.space.lg};
  overflow: hidden;

  ${media.sm} { height: 160px; }
`;

export const Hills = styled.svg`
  position: absolute;
  inset: auto 0 0;
  width: 100%;
  height: 70%;
`;

/** A bunch of leaves rising from each bottom corner. */
export const GroundLeaves = styled.img<{ $side: 'left' | 'right' }>`
  position: absolute;
  bottom: -4px;
  ${({ $side }) => $side}: -10px;
  width: clamp(150px, 18vw, 250px);
  height: auto;
  filter: drop-shadow(0 6px 10px rgba(24, 29, 25, 0.14));

  ${media.sm} { width: 104px; }
`;

export const Line = styled.div`
  position: relative;
  margin-top: -36px;
  font-family: ${({ theme }) => theme.fonts.script};
  font-size: clamp(1.6rem, 3.2vw, 2.4rem);
  font-weight: 600;
  line-height: 1.1;
  text-align: center;
  color: ${({ theme }) => theme.colors.primaryStrong};
  transform: rotate(-4deg);
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6);

  ${media.sm} { margin-top: -50px; font-size: 1.45rem; }
`;
