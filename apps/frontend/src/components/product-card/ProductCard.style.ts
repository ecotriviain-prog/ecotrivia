import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { fonts, textStyle } from '@/theme';
import { WishlistHeart } from '../wishlist-heart';

/** Cards narrower than this (2-up on phones, the cart drawer) get a round icon button and smaller type. */
const NARROW = '@container card (max-width: 250px)';

export const MainPhoto = styled.span`
  position: absolute;
  inset: 0;
`;

/** Second photo, faded in on hover (devices with a mouse only). */
export const HoverPhoto = styled.span`
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity ${({ theme }) => theme.transition.base};
`;

export const Card = styled.article<{ $soldOut: boolean }>`
  container: card / inline-size;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
  transition: box-shadow ${({ theme }) => theme.transition.base};

  ${MainPhoto} img, ${HoverPhoto} img { filter: ${({ $soldOut }) => ($soldOut ? 'grayscale(0.5) opacity(0.75)' : 'none')}; }

  @media (hover: hover) {
    &:hover { box-shadow: ${({ theme }) => theme.shadow.md}; }
    &:hover ${HoverPhoto} { opacity: 1; }
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    ${HoverPhoto} { transition: none; }
  }
`;

/** The photo, edge to edge at the top of the card. */
/** The photo link plus the wishlist heart (a button can't sit inside the link). */
export const PhotoBox = styled.div`
  position: relative;
`;

export const SaveHeart = styled(WishlistHeart)`
  position: absolute;
  right: ${({ theme }) => theme.space.sm};
  bottom: ${({ theme }) => theme.space.sm};
  z-index: 1;

  ${NARROW} { right: ${({ theme }) => theme.space.xs}; bottom: ${({ theme }) => theme.space.xs}; width: 32px; height: 32px; }
`;

export const Media = styled(Link)`
  position: relative;
  display: block;
  aspect-ratio: 1;
  background: ${({ theme }) => theme.colors.secondaryContainer};
  overflow: hidden;

  img { display: block; width: 100%; height: 100%; object-fit: cover; }
`;

/** Pills on the photo's top corners: badge / sold out on the left, % off on the right. */
export const Corner = styled.div<{ $side: 'left' | 'right'; $alone?: boolean }>`
  position: absolute;
  top: ${({ theme }) => theme.space.sm};
  ${({ $side, theme }) => `${$side}: ${theme.space.sm};`}
  max-width: ${({ $alone, theme }) => ($alone ? `calc(100% - 2 * ${theme.space.sm})` : `calc(50% - ${theme.space.sm})`)};
  pointer-events: none;

  > span {
    display: block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    border-radius: ${({ theme }) => theme.radius.pill};
    white-space: nowrap;
  }

  ${NARROW} {
    top: ${({ theme }) => theme.space.xs};
    ${({ $side, theme }) => `${$side}: ${theme.space.xs};`}
    > span { padding: 2px 8px; font-size: 0.625rem; }
    [data-upto] { display: none; }
  }
  /* Smallest phones in a sliding row: "13%" rather than a cut-off "13% …". */
  @container card (max-width: 140px) {
    [data-off] { display: none; }
  }
`;

/** "4.8 ★ | 444" at the photo's bottom-left. */
export const RatingChip = styled.span`
  ${textStyle('labelMd')}
  position: absolute;
  left: ${({ theme }) => theme.space.sm};
  bottom: ${({ theme }) => theme.space.sm};
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  pointer-events: none;

  svg { color: ${({ theme }) => theme.colors.primary}; }
  small { ${textStyle('labelSm')} color: ${({ theme }) => theme.colors.textMuted}; letter-spacing: 0; }

  ${NARROW} { left: ${({ theme }) => theme.space.xs}; bottom: ${({ theme }) => theme.space.xs}; }
`;

export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xxs};
  flex: 1;
  min-width: 0;
  padding: ${({ theme }) => theme.space.md};

  ${NARROW} { padding: ${({ theme }) => theme.space.sm}; }
`;

export const Name = styled(Link)`
  ${textStyle('titleLg')}
  font-family: ${fonts.headline};
  color: ${({ theme }) => theme.colors.text};
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  &:hover { color: ${({ theme }) => theme.colors.primary}; }
  /* Narrow cards (phones): always two lines tall, so taglines and prices line up across the grid. */
  ${NARROW} { font-size: 1rem; line-height: 1.35rem; min-height: calc(2 * 1.35rem); }
`;

export const Tagline = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

/** Price on the left, the action on the right, pinned to the card's bottom. */
export const Footer = styled.div<{ $wrap?: boolean }>`
  margin-top: auto;
  padding-top: ${({ theme }) => theme.space.sm};
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* With the − 1 + stepper, which is wider than the bag, a long price pushes it to its own line. */
  flex-wrap: ${({ $wrap }) => ($wrap ? 'wrap' : 'nowrap')};
  gap: ${({ theme }) => theme.space.xs};
`;

export const Price = styled.p`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: ${({ theme }) => theme.space.xs};
  min-width: 0;
  margin: 0;

  strong { ${textStyle('titleLg')} color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  s { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }

  ${NARROW} { strong { ${textStyle('titleMd')} } }
`;

/** "Add to cart" / "View product" pill; a round icon button on narrow cards. */
export const Action = styled.button`
  ${textStyle('labelLg')}
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.xs};
  min-height: 40px;
  padding: 0 ${({ theme }) => theme.space.md};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  white-space: nowrap;
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast};

  svg { display: none; }
  &:hover:not(:disabled) { background: ${({ theme }) => theme.colors.primaryHover}; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  ${NARROW} {
    width: 36px;
    min-height: 36px;
    padding: 0;
    span { display: none; }
    svg { display: block; }
  }
`;

/** Phones: − 2 + in place of the bag once a simple product is in the cart. */
export const Stepper = styled.div`
  flex-shrink: 0;

  > div { background: ${({ theme }) => theme.colors.primary}; border-color: ${({ theme }) => theme.colors.primary}; }
  button, span { color: ${({ theme }) => theme.colors.onPrimary}; }
  button { width: 28px; height: 34px; }
  button:hover:not(:disabled) { background: ${({ theme }) => theme.colors.primaryHover}; }
  span { min-width: 18px; }
`;

/** Read out by screen readers only (the rating chip sits inside the hidden photo link). */
export const Hidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`;
