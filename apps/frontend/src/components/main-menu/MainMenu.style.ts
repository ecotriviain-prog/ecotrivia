import styled, { css, keyframes } from 'styled-components';
import { media, textStyle } from '@/theme';

/** Sits directly under the logo/search row, in the same header block (no divider). */
export const Nav = styled.nav`
  ${media.md} { display: none; }
`;

export const List = styled.ul`
  list-style: none;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.space.md};
  max-width: ${({ theme }) => theme.layout.maxWidth};
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  column-gap: ${({ theme }) => theme.space.xs};
`;

/** Mega dropdowns span the whole header, so their item mustn't be the positioning box. */
export const Item = styled.li<{ $mega: boolean }>`
  position: ${({ $mega }) => ($mega ? 'static' : 'relative')};
`;

export const TopRow = styled.div<{ $active: boolean; $highlight: boolean }>`
  display: flex;
  align-items: center;
  height: 48px;
  color: ${({ theme, $highlight }) => ($highlight ? theme.colors.tertiaryStrong : theme.colors.text)};
  position: relative;

  /* Underline that grows from the centre on hover / when the section is current. */
  &::after {
    content: '';
    position: absolute;
    left: ${({ theme }) => theme.space.sm};
    right: ${({ theme }) => theme.space.sm};
    bottom: 8px;
    height: 2px;
    border-radius: 2px;
    background: currentColor;
    transform: scaleX(${({ $active }) => ($active ? 1 : 0)});
    transition: transform ${({ theme }) => theme.transition.base};
  }
  &:hover::after { transform: scaleX(1); }
  &:hover { color: ${({ theme, $highlight }) => ($highlight ? theme.colors.tertiaryDeep : theme.colors.primary)}; }
  ${({ $active, $highlight, theme }) =>
    $active && !$highlight && css`color: ${theme.colors.primary};`}

  @media (prefers-reduced-motion: reduce) { &::after { transition: none; } }
`;

const topText = css`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 100%;
  padding: 0 ${({ theme }) => theme.space.sm};
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 13px;
  color: inherit;
  white-space: nowrap;
  background: none;
  border: none;
  cursor: pointer;

  svg { transition: transform ${({ theme }) => theme.transition.base}; }
  &[aria-expanded='true'] svg { transform: rotate(180deg); }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: -4px;
    border-radius: ${({ theme }) => theme.radius.sm};
  }

  /* Laptops and small desktops: tighter, so the whole menu stays on one line. */
  ${media.lg} {
    padding: 0 6px;
    letter-spacing: 0.02em;
    font-size: 12.5px;
    gap: 4px;
  }
`;

export const TopLink = styled.a`${topText}`;
export const TopButton = styled.button`${topText}`;

/** Small chevron next to a top item that is also a link. */
export const Toggle = styled.button`
  ${topText}
  padding: 0 ${({ theme }) => theme.space.xs} 0 0;
  margin-left: -${({ theme }) => theme.space.xs};
`;

export const Panel = styled.div<{ $open: boolean; $mega: boolean }>`
  position: absolute;
  top: 100%;
  z-index: 1;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.lg};
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  transform: translateY(${({ $open }) => ($open ? 0 : '-6px')});
  transition:
    opacity ${({ theme }) => theme.transition.base},
    transform ${({ theme }) => theme.transition.base},
    visibility 0s linear ${({ $open }) => ($open ? '0s' : '200ms')};

  ${({ $mega, theme }) =>
    $mega
      ? css`
          left: 0;
          right: 0;
          padding: ${theme.space.lg} 0;
          border-top: 1px solid ${theme.colors.outlineVariant};
        `
      : css`
          left: 0;
          min-width: 220px;
          padding: ${theme.space.xs};
          border: 1px solid ${theme.colors.outlineVariant};
          border-radius: ${theme.radius.md};
          margin-top: -4px;
        `}

  @media (prefers-reduced-motion: reduce) { transition: none; transform: none; }
`;

export const Columns = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.xl};
`;

export const Column = styled.div`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.space.xs};
`;

export const ColumnHeading = styled.p`
  ${textStyle('titleSm')}
  padding: 0 ${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.primary};

  a { color: inherit; }
  a:hover { text-decoration: underline; text-underline-offset: 3px; }
`;

export const ColumnLinks = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 2px;
`;

const listRow = css<{ $flyout?: boolean }>`
  ${textStyle('bodyMd')}
  display: block;
  white-space: nowrap;

  /* A row that opens a flyout: label on the left, chevron on the right, no hover nudge. */
  ${({ $flyout, theme }) =>
    $flyout &&
    css`
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: ${theme.space.md};
      &:hover, &:focus-visible { padding-left: ${theme.space.sm}; }
    `}

  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const ListLink = styled.a<{ $highlight?: boolean; $flyout?: boolean }>`
  ${listRow}
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.radius.sm};
  color: ${({ theme, $highlight }) => ($highlight ? theme.colors.tertiaryStrong : theme.colors.textSecondary)};
  transition: background ${({ theme }) => theme.transition.fast}, color ${({ theme }) => theme.transition.fast},
    padding ${({ theme }) => theme.transition.fast};

  &:hover,
  &:focus-visible {
    background: ${({ theme }) => theme.colors.surfaceContainer};
    color: ${({ theme }) => theme.colors.primary};
    padding-left: ${({ theme }) => theme.space.md};
  }
  &[aria-current='page'] { color: ${({ theme }) => theme.colors.primary}; font-weight: 600; }
  ${({ $flyout, theme }) => $flyout && css`&&:hover, &&:focus-visible { padding-left: ${theme.space.sm}; }`}
`;

/** A flyout parent with no page of its own. */
export const ListLabel = styled.span<{ $flyout?: boolean }>`
  ${listRow}
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: default;
`;

const flyoutIn = keyframes`
  from { opacity: 0; transform: translateX(var(--flyout-from, -4px)); }
`;

/** Side panel of a list dropdown (e.g. Plants › Shop by Location › Balcony). */
export const Flyout = styled.ul`
  list-style: none;
  position: absolute;
  top: calc(-1 * ${({ theme }) => theme.space.xs} - 1px);
  left: calc(100% + ${({ theme }) => theme.space.xs});
  z-index: 1;
  min-width: 200px;
  margin: 0;
  padding: ${({ theme }) => theme.space.xs};
  gap: 2px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: ${({ theme }) => theme.shadow.lg};
  /* display:none while closed, so an off-screen flyout never widens the page. */
  display: none;

  /* Bridges the gap so the pointer can travel from the row into the flyout. */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(-1 * ${({ theme }) => theme.space.xs} - 1px);
    width: ${({ theme }) => theme.space.xs};
  }

  animation: ${flyoutIn} ${({ theme }) => theme.transition.fast};

  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

export const FlyoutItem = styled.li`
  position: relative;

  &:hover > ${Flyout},
  &:focus-within > ${Flyout} { display: grid; }

  /* Keep the parent row lit while its flyout is open. */
  &:hover > a,
  &:hover > span,
  &:focus-within > a {
    background: ${({ theme }) => theme.colors.surfaceContainer};
    color: ${({ theme }) => theme.colors.primary};
  }
  &:hover > a svg { color: ${({ theme }) => theme.colors.primary}; }

  &[data-flip='true'] > ${Flyout} {
    left: auto;
    right: calc(100% + ${({ theme }) => theme.space.xs});
    --flyout-from: 4px;
    &::before { left: auto; right: calc(-1 * ${({ theme }) => theme.space.xs} - 1px); }
  }
`;

export const MegaGrid = styled.div<{ $withPromo: boolean }>`
  display: grid;
  grid-template-columns: ${({ $withPromo }) => ($withPromo ? '1fr 260px' : '1fr')};
  gap: ${({ theme }) => theme.space.xl};
  align-items: start;
`;

/** "Shop all" card on the right of a mega dropdown. */
export const Promo = styled.a`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  align-content: end;
  min-height: 170px;
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.lg};
  color: ${({ theme }) => theme.colors.onPrimary};
  background:
    radial-gradient(circle at 110% -10%, ${({ theme }) => theme.palette.tertiary[60]}66 0, transparent 50%),
    ${({ theme }) => theme.colors.primaryStrong};
  transition: transform ${({ theme }) => theme.transition.base}, box-shadow ${({ theme }) => theme.transition.base};

  &:hover { transform: translateY(-2px); box-shadow: ${({ theme }) => theme.shadow.md}; }
  &:hover svg { transform: translateX(4px); }

  @media (prefers-reduced-motion: reduce) { &:hover { transform: none; } }
`;

export const PromoEyebrow = styled.span`
  ${textStyle('labelSm')}
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.palette.primary[80]};
`;

export const PromoTitle = styled.span`
  ${textStyle('headlineSm')}
`;

export const PromoCta = styled.span`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: ${({ theme }) => theme.space.xs};

  svg { transition: transform ${({ theme }) => theme.transition.fast}; }
`;
