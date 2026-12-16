import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Root = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 0;

  ${media.sm} { gap: ${({ theme }) => theme.space.xs}; }
`;

/** The option's heading, with an optional link (size guide) on the right. */
export const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0 ${({ theme }) => theme.space.md};
  min-height: 44px;

  ${media.sm} { min-height: 32px; }
`;

export const Legend = styled.span`
  ${textStyle('titleMd')}
  color: ${({ theme }) => theme.colors.text};

  strong { font-weight: 400; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Choices = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: ${({ theme }) => theme.space.xs};

  /* Phones: pills as wide as their words, wrapping, so 12 planters take a few lines, not a screen. */
  ${media.sm} {
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space.xs};
  }
`;

/** A tile: name, then its price when prices differ; the chosen one is filled. */
export const Choice = styled.label<{ $checked: boolean; $soldOut: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 64px;
  padding: ${({ theme }) => theme.space.sm};
  border: 2px solid ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.outlineVariant)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $checked }) => ($checked ? theme.colors.primaryContainer : theme.colors.surface)};
  color: ${({ theme, $checked, $soldOut }) => ($checked ? theme.colors.onPrimaryContainer : $soldOut ? theme.colors.textMuted : theme.colors.text)};
  box-shadow: ${({ theme, $checked }) => ($checked ? theme.shadow.md : theme.shadow.sm)};
  text-align: center;
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.transition.fast}, background ${({ theme }) => theme.transition.fast}, transform ${({ theme }) => theme.transition.fast};

  span {
    ${textStyle('titleMd')}
    overflow-wrap: anywhere;
    text-decoration: ${({ $soldOut }) => ($soldOut ? 'line-through' : 'none')};
  }
  small { ${textStyle('bodySm')} font-weight: 600; }
  small[data-unit] { font-weight: 500; }
  em { ${textStyle('labelSm')} font-style: normal; }
  input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  &:hover { border-color: ${({ theme }) => theme.colors.primary}; transform: translateY(-1px); }
  &:focus-within { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  /* Phones: one line, "Krish ₹249", in a rounded pill. */
  ${media.sm} {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0 6px;
    min-height: 40px;
    padding: 6px 14px;
    border-radius: ${({ theme }) => theme.radius.pill};

    span { ${textStyle('labelMd')} overflow-wrap: normal; }
    small { ${textStyle('labelSm')} font-weight: 600; opacity: 0.85; }
    em { flex-basis: 100%; }
  }
`;

export const Swatches = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
`;

/** A colour circle; a diagonal line marks one that can't be bought with the other choices. */
export const Swatch = styled.label<{ $color: string; $checked: boolean; $unavailable: boolean }>`
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid ${({ theme, $checked }) => ($checked ? theme.colors.primary : 'transparent')};
  padding: 3px;
  cursor: pointer;

  &::before {
    content: '';
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: ${({ $color }) => $color};
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.18);
    opacity: ${({ $unavailable }) => ($unavailable ? 0.45 : 1)};
  }
  &::after {
    content: '';
    display: ${({ $unavailable }) => ($unavailable ? 'block' : 'none')};
    position: absolute;
    left: 50%;
    top: 6px;
    bottom: 6px;
    width: 2px;
    background: ${({ theme }) => theme.colors.textMuted};
    transform: translateX(-50%) rotate(45deg);
  }

  input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  &:hover { border-color: ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.outline)}; }
  &:focus-within { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;
