import { Link } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';
import { COLUMNS } from './components/cart-line/CartLine.style';

/** Card look shared by the table, the summary and the empty state. */
const card = css`
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.md};
`;

/** Full-width banner: soft green wash, the garden photo fading in from the right, real leaves in the corners. */
export const Hero = styled.section`
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(70% 120% at 0% 0%, ${({ theme }) => theme.colors.primaryContainer} 0%, transparent 60%),
    linear-gradient(180deg, ${({ theme }) => theme.colors.surfaceContainer} 0%, ${({ theme }) => theme.colors.background} 100%);
`;

export const HeroPhoto = styled.picture`
  position: absolute;
  inset: 0 0 0 auto;
  width: 68%;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 55% 62%;
    display: block;
    /* Fade into the wash on the left and into the page at the bottom. */
    mask-image: linear-gradient(to right, transparent 0%, #000 38%), linear-gradient(to top, transparent 0%, #000 30%);
    mask-composite: intersect;
    -webkit-mask-composite: source-in;
  }

  ${media.sm} { display: none; }
`;

const LEAVES = {
  left: css`top: -10px; left: -40px; width: 270px; ${media.sm} { width: 150px; top: -8px; left: -36px; }`,
  right: css`
    top: -30px; right: -60px; width: 200px; transform: scaleX(-1);
    ${media.sm} { width: 140px; top: -8px; right: -36px; }
  `,
};

export const HeroLeaves = styled.img<{ $at: keyof typeof LEAVES }>`
  position: absolute;
  height: auto;
  pointer-events: none;
  filter: drop-shadow(0 10px 14px rgba(24, 29, 25, 0.16));
  ${({ $at }) => LEAVES[$at]}
`;

export const HeroCopy = styled.div`
  position: relative;
  display: grid;
  justify-items: start;
  gap: ${({ theme }) => theme.space.sm};
  padding: 72px 0 64px 7%;

  h1 {
    ${textStyle('displayLg')}
    margin: 0;
    color: ${({ theme }) => theme.colors.primaryStrong};
    letter-spacing: -0.01em;
  }
  p { ${textStyle('titleLg')} margin: 0; font-weight: 400; color: ${({ theme }) => theme.colors.text}; }

  ${media.sm} {
    justify-items: center;
    padding: 48px 0 32px;
    text-align: center;
    h1 { ${textStyle('displaySm')} }
    p { ${textStyle('bodyLg')} }
  }
`;

export const BackPill = styled(Link)`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  margin-top: ${({ theme }) => theme.space.md};
  padding: 12px 22px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font-weight: 600;
  text-decoration: none;
  box-shadow: ${({ theme }) => theme.shadow.md};
  transition: transform ${({ theme }) => theme.transition.fast};

  &:hover { transform: translateX(-2px); color: ${({ theme }) => theme.colors.primary}; }

  ${media.sm} { display: none; }
`;

export const Page = styled.div`
  position: relative;
  padding: ${({ theme }) => theme.space.sm} 0 0;
`;

/** Items and coupon on the left, the summary card on the right; one column below 900px. */
export const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 360px);
  gap: ${({ theme }) => theme.space.xl};
  align-items: start;

  ${media.md} { grid-template-columns: minmax(0, 1fr); gap: ${({ theme }) => theme.space.lg}; }
`;

/** One card around the headings and rows on wide screens; on narrow ones each row is its own card. */
export const Table = styled.div`
  ${card}
  overflow: hidden;

  ${media.md} { border: none; background: none; box-shadow: none; overflow: visible; }
`;

export const Columns = styled.div`
  ${textStyle('labelMd')}
  display: grid;
  grid-template-columns: 96px ${COLUMNS};
  column-gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;

  span:first-child { grid-column: span 2; }
  span:last-child { text-align: right; }

  ${media.md} { display: none; }
`;

export const Lines = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Problem = styled.p`
  ${textStyle('bodyMd')}
  margin: ${({ theme }) => theme.space.md} 0 0;
  color: ${({ theme }) => theme.colors.error};
`;

/** Soft green strip around the coupon field. */
export const CouponBar = styled.div`
  margin-top: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: color-mix(in srgb, ${({ theme }) => theme.colors.primaryContainer} 45%, ${({ theme }) => theme.colors.surface});

  ${media.md} { margin-top: ${({ theme }) => theme.space.md}; }
  ${media.sm} { padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md}; }
`;

export const Summary = styled.section`
  ${card}
  position: sticky;
  top: 120px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.xl};

  h2 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  > button { min-height: 56px; border-radius: ${({ theme }) => theme.radius.pill}; margin-top: ${({ theme }) => theme.space.xs}; }

  ${media.md} { position: static; }
  ${media.sm} {
    padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md};
    > button { padding-inline: ${({ theme }) => theme.space.sm}; }
  }
`;

export const Totals = styled.dl`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  margin: 0;

  dt, dd { ${textStyle('bodyLg')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  dd { text-align: right; }
  .good { color: ${({ theme }) => theme.colors.primary}; font-weight: 600; }
`;

export const Grand = styled.p`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 0;
  padding-top: ${({ theme }) => theme.space.md};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  span { ${textStyle('titleLg')} font-weight: 700; color: ${({ theme }) => theme.colors.text}; }
  strong { ${textStyle('headlineMd')} font-weight: 700; color: ${({ theme }) => theme.colors.primaryStrong}; }
`;

export const Note = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.textSecondary};

  strong { color: ${({ theme }) => theme.colors.primary}; }
  &.bad { color: ${({ theme }) => theme.colors.error}; }
`;

export const Trust = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: ${({ theme }) => theme.space.xs} 0 0;
  padding: 0;
  list-style: none;

  li {
    ${textStyle('labelMd')}
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 0 ${({ theme }) => theme.space.xs};
    text-align: center;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  li + li { border-left: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
  svg { color: ${({ theme }) => theme.colors.primary}; }
`;

export const Empty = styled.div`
  ${card}
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.md};
  max-width: 560px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space.xxl} ${({ theme }) => theme.space.lg};
  text-align: center;

  img { width: 120px; height: auto; transform: rotate(-20deg); filter: drop-shadow(0 8px 12px rgba(24, 29, 25, 0.15)); }
  h2 { ${textStyle('headlineMd')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  p { ${textStyle('bodyLg')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
