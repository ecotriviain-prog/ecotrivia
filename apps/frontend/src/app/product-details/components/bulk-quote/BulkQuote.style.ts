import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Root = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  min-width: 0;
`;

/** Dashed price box: unit price, struck price, saving pill. */
export const PriceBox = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border: 1.5px dashed ${({ theme }) => theme.colors.secondaryStrong};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};

  p { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 ${({ theme }) => theme.space.xs}; margin: 0; min-width: 0; }
  strong { ${textStyle('headlineMd')} color: ${({ theme }) => theme.colors.text}; }
  span { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; }
  s { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textMuted}; }
  small { display: block; width: 100%; ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Save = styled.em`
  ${textStyle('labelMd')}
  font-style: normal;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  color: ${({ theme }) => theme.colors.onSecondaryContainer};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

export const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0 ${({ theme }) => theme.space.md};
  margin-bottom: ${({ theme }) => theme.space.xs};

  h2 { ${textStyle('titleMd')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} font-style: italic; color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Tiers = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: ${({ theme }) => theme.space.xs};

  ${media.sm} { grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); }
`;

/** A band tile: "30–50" over "25% off"; the chosen one gets a dark border. */
export const Tier = styled.label<{ $checked: boolean }>`
  position: relative;
  display: grid;
  justify-items: center;
  gap: 2px;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.xs};
  border: ${({ $checked }) => ($checked ? '2px' : '1px')} solid ${({ theme, $checked }) => ($checked ? theme.colors.text : theme.colors.outline)};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface};
  text-align: center;
  cursor: pointer;

  span { ${textStyle('titleMd')} color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
  &:hover { border-color: ${({ theme }) => theme.colors.text}; }
  &:focus-within { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Contact = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};

  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;

export const Submit = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  justify-items: center;

  > button { width: 100%; }
  p { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  a { color: ${({ theme }) => theme.colors.primary}; font-weight: 600; text-decoration: underline; }
`;

export const Perks = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    ${textStyle('bodySm')}
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.surfaceContainer};
    color: ${({ theme }) => theme.colors.text};
  }
  svg { color: ${({ theme }) => theme.colors.primary}; flex-shrink: 0; }
`;

export const Done = styled.div`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};

  svg { flex-shrink: 0; margin-top: 2px; }
  p { margin: 0; }
  strong { display: block; }
`;
