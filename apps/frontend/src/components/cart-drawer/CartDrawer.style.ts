import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { textStyle } from '@/theme';

/** "Add ₹120 more to unlock free delivery" over a thin bar. */
export const FreeDelivery = styled.div`
  ${textStyle('bodySm')}
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.text};

  strong { color: ${({ theme }) => theme.colors.primary}; }
`;

export const Lines = styled.ul`
  margin: 0;
  padding: 0 ${({ theme }) => theme.space.lg};
  list-style: none;
`;

export const Line = styled.li<{ $busy?: boolean }>`
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) auto;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md} 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  opacity: ${({ $busy }) => ($busy ? 0.6 : 1)};
  transition: opacity ${({ theme }) => theme.transition.fast};
`;

export const Thumb = styled(Link)`
  grid-row: span 2;
  width: 64px;
  height: 64px;
  border-radius: ${({ theme }) => theme.radius.sm};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.surfaceContainer};

  img { width: 100%; height: 100%; object-fit: cover; display: block; }
`;

/** Name across the top (the stepper below it removes the item at 1). */
export const Info = styled.div`
  grid-column: 2 / -1;
  display: grid;
  gap: 2px;
  min-width: 0;

  a {
    ${textStyle('titleSm')}
    color: ${({ theme }) => theme.colors.text};
    text-decoration: none;
    overflow-wrap: anywhere;
    &:hover { text-decoration: underline; }
  }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Price = styled.p`
  ${textStyle('titleSm')}
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  color: ${({ theme }) => theme.colors.text};

  s { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

/** Bin (top right) and stepper (bottom right). */
export const Side = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
`;

export const Warn = styled.p`
  ${textStyle('bodySm')}
  grid-column: 2 / -1;
  margin: 0;
  color: ${({ theme }) => theme.colors.error};
`;

export const Recommended = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.lg};

  h3 { ${textStyle('titleLg')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
`;

export const Empty = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.xxl} ${({ theme }) => theme.space.lg};
  text-align: center;

  p { ${textStyle('titleMd')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
`;

export const Problem = styled.p`
  ${textStyle('bodySm')}
  margin: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg} 0;
  color: ${({ theme }) => theme.colors.error};
`;

/** Total and Checkout; the breakdown folds out above. */
export const Breakdown = styled.dl`
  display: grid;
  grid-template-columns: 1fr auto;
  row-gap: ${({ theme }) => theme.space.xs};
  margin: 0 0 ${({ theme }) => theme.space.md};
  padding-bottom: ${({ theme }) => theme.space.sm};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  dt, dd { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  dd { text-align: right; padding-left: ${({ theme }) => theme.space.md}; }
  dt small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
  dt:last-of-type, dd:last-of-type {
    ${textStyle('titleSm')}
    padding-top: ${({ theme }) => theme.space.xs};
    border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  }
`;

export const Bottom = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};

  > button:last-child { flex: 1; max-width: 220px; border-radius: ${({ theme }) => theme.radius.pill}; }
`;

export const Total = styled.div`
  display: grid;
  min-width: 0;

  strong { ${textStyle('headlineSm')} color: ${({ theme }) => theme.colors.text}; }
  button {
    ${textStyle('bodySm')}
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.textSecondary};
    cursor: pointer;
    text-align: left;
  }
`;
