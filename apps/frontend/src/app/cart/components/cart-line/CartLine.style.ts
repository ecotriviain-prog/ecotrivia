import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Same columns as the table headings in CartPage: photo + details | price | stepper + bin | total. */
export const COLUMNS = 'minmax(0, 1fr) 84px 164px 84px';

/**
 * Wide screens: a table row. Below 900px a card: photo | details and price, with the stepper and
 * bin on a row underneath; the separate price and total columns step aside.
 */
export const Line = styled.li<{ $busy?: boolean }>`
  display: grid;
  grid-template-columns: 96px ${COLUMNS};
  grid-template-areas: 'thumb details price controls total';
  column-gap: ${({ theme }) => theme.space.md};
  align-items: center;
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.lg};
  opacity: ${({ $busy }) => ($busy ? 0.6 : 1)};
  transition: opacity ${({ theme }) => theme.transition.fast};

  & + & { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }

  ${media.md} {
    grid-template-columns: 112px minmax(0, 1fr);
    column-gap: ${({ theme }) => theme.space.lg};
    grid-template-areas:
      'thumb details'
      'thumb price'
      'controls controls';
    row-gap: ${({ theme }) => theme.space.xs};
    padding: ${({ theme }) => theme.space.md};
    border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow.md};

    & + & { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; margin-top: ${({ theme }) => theme.space.md}; }
  }

  ${media.sm} {
    grid-template-columns: 96px minmax(0, 1fr);
    column-gap: ${({ theme }) => theme.space.md};
  }
`;

export const Thumb = styled(Link)`
  grid-area: thumb;
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  border-radius: ${({ theme }) => theme.radius.md};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.textMuted};
  box-shadow: ${({ theme }) => theme.shadow.sm};

  img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform ${({ theme }) => theme.transition.base}; }
  &:hover img { transform: scale(1.04); }

  ${media.md} { align-self: start; }
`;

export const Details = styled.div`
  grid-area: details;
  display: grid;
  justify-items: start;
  gap: 4px;
  min-width: 0;

  ${media.md} { align-self: end; }
`;

export const Name = styled(Link)`
  ${textStyle('titleMd')}
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;
  overflow-wrap: anywhere;

  &:hover { color: ${({ theme }) => theme.colors.primary}; }
`;

export const Option = styled.span`
  ${textStyle('bodyMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const InStock = styled.span`
  ${textStyle('labelMd')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  padding: 3px 10px 3px 4px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};

  svg {
    width: 16px;
    height: 16px;
    padding: 2px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
  }
`;

export const Short = styled.p`
  ${textStyle('bodySm')}
  margin: 4px 0 0;
  color: ${({ theme }) => theme.colors.error};
`;

export const UnitPrice = styled.p`
  ${textStyle('titleMd')}
  grid-area: price;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};

  s { ${textStyle('bodySm')} display: block; color: ${({ theme }) => theme.colors.textMuted}; }

  ${media.md} {
    ${textStyle('titleLg')}
    align-self: start;
    font-weight: 700;
    s { display: inline; margin-left: ${({ theme }) => theme.space.xs}; }
  }
`;

/** Rounded stepper with the bin beside it. */
export const Controls = styled.div`
  grid-area: controls;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};

  > div:first-child {
    border-color: ${({ theme }) => theme.colors.outlineVariant};
    box-shadow: ${({ theme }) => theme.shadow.sm};
    button { width: 38px; height: 38px; }
  }

  ${media.md} {
    justify-content: center;
    gap: ${({ theme }) => theme.space.lg};
    margin-top: ${({ theme }) => theme.space.sm};
    > div:first-child button { width: 44px; height: 44px; }
  }
`;

export const TotalCell = styled.p`
  ${textStyle('titleMd')}
  grid-area: total;
  margin: 0;
  font-weight: 700;
  text-align: right;
  color: ${({ theme }) => theme.colors.text};

  ${media.md} { display: none; }
`;
