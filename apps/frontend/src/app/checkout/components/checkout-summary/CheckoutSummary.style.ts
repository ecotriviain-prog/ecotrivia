import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Items = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Item = styled.li`
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
`;

/** Photo with the quantity in a dark bubble at its corner. */
export const Pic = styled.span`
  position: relative;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textMuted};

  img { width: 100%; height: 100%; object-fit: cover; border-radius: inherit; display: block; }
  b {
    ${textStyle('labelSm')}
    position: absolute;
    top: -8px;
    right: -8px;
    min-width: 22px;
    height: 22px;
    padding: 0 6px;
    display: grid;
    place-items: center;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.inverseSurface};
    color: ${({ theme }) => theme.colors.onInverseSurface};
  }
`;

export const ItemName = styled.span`
  display: grid;
  min-width: 0;

  span { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const ItemPrice = styled.span`
  ${textStyle('bodyMd')}
  color: ${({ theme }) => theme.colors.text};
`;

export const Totals = styled.dl`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  margin: 0;

  dt, dd { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  dd { text-align: right; }
  dd.muted { color: ${({ theme }) => theme.colors.textSecondary}; }
  .discount { color: ${({ theme }) => theme.colors.primary}; }
`;

export const Grand = styled.p`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 0;

  span:first-child { ${textStyle('titleLg')} color: ${({ theme }) => theme.colors.text}; }
  strong { ${textStyle('headlineSm')} color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} margin-right: ${({ theme }) => theme.space.xs}; color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const FreeHint = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  strong { color: ${({ theme }) => theme.colors.primary}; }
`;
