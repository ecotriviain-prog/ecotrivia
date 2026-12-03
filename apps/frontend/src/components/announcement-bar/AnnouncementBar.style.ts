import { Link } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components';
import { media, textStyle } from '@/theme';

const scroll = keyframes`
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
`;

export const Bar = styled.section`
  background: ${({ theme }) => theme.colors.primaryStrong};
  color: ${({ theme }) => theme.colors.onPrimary};
  overflow: hidden;
`;

export const Viewport = styled.div`
  height: 40px;
  display: flex;
  align-items: center;
  /* Soft fade at both edges. */
  mask-image: linear-gradient(to right, transparent, #000 4%, #000 96%, transparent);

  ${media.sm} { height: 36px; }
`;

export const Track = styled.div<{ $duration: number }>`
  display: flex;
  flex-shrink: 0;
  width: max-content;
  animation: ${scroll} ${({ $duration }) => $duration}s linear infinite;

  /* Pause so people can read or click. */
  ${Bar}:hover &,
  ${Bar}:focus-within & { animation-play-state: paused; }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const itemBase = css`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: 0 ${({ theme }) => theme.space.xxl};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
  color: inherit;

  ${media.sm} {
    ${textStyle('labelMd')}
    padding: 0 ${({ theme }) => theme.space.xl};
  }
`;

export const Item = styled.span`
  ${itemBase}
`;

const linkStyles = css`
  ${itemBase}
  text-decoration: none;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
`;

/** Internal path, e.g. /shop?category=seeds-bulbs */
export const ItemLink = styled(Link)`
  ${linkStyles}
`;

/** Full https:// URL, opened in a new tab. */
export const ExternalItemLink = styled.a`
  ${linkStyles}
`;
