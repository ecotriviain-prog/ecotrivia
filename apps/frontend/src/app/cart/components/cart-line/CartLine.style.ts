import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/**
 * One table row: product | price | quantity | total + bin (same columns as the headings).
 * Below 900px: product (with price, stepper and bin under the name) | total.
 */
export const Line = styled.li<{ $busy?: boolean }>`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 120px 180px 120px;
  gap: ${({ theme }) => theme.space.md};
  align-items: start;
  padding: ${({ theme }) => theme.space.lg} 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  opacity: ${({ $busy }) => ($busy ? 0.6 : 1)};
  transition: opacity ${({ theme }) => theme.transition.fast};

  ${media.md} { grid-template-columns: minmax(0, 1fr) auto; }
`;

export const Product = styled.div`
  display: grid;
  grid-template-columns: 80px minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.md};
  min-width: 0;

  ${media.sm} { grid-template-columns: 64px minmax(0, 1fr); gap: ${({ theme }) => theme.space.sm}; }
`;

export const Thumb = styled(Link)`
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  border-radius: ${({ theme }) => theme.radius.sm};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.textMuted};

  img { width: 100%; height: 100%; object-fit: cover; display: block; }
`;

export const Details = styled.div`
  display: grid;
  align-content: start;
  justify-items: start;
  gap: ${({ theme }) => theme.space.xxs};
  min-width: 0;
`;

export const Name = styled(Link)`
  ${textStyle('titleMd')}
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;
  overflow-wrap: anywhere;

  &:hover { text-decoration: underline; }
`;

export const Option = styled.span`
  ${textStyle('bodyMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;

/** Price column on wide screens; a line under the name on narrow ones. */
export const UnitPrice = styled.p<{ $inline?: boolean }>`
  ${textStyle('titleSm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.primary};

  s { ${textStyle('bodySm')} margin-left: ${({ theme }) => theme.space.xs}; color: ${({ theme }) => theme.colors.textMuted}; }

  ${({ $inline }) => ($inline ? 'display: none;' : '')}
  ${media.md} { display: ${({ $inline }) => ($inline ? 'block' : 'none')}; }
`;

/** Stepper (+ bin on narrow screens). */
export const Controls = styled.div<{ $inline?: boolean }>`
  display: ${({ $inline }) => ($inline ? 'none' : 'flex')};
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  margin-top: ${({ $inline, theme }) => ($inline ? theme.space.xs : '0')};

  ${media.md} { display: ${({ $inline }) => ($inline ? 'flex' : 'none')}; }
`;

export const Short = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.error};
`;

export const TotalCell = styled.div`
  display: grid;
  justify-items: end;
  gap: ${({ theme }) => theme.space.sm};

  strong { ${textStyle('titleMd')} color: ${({ theme }) => theme.colors.primary}; }
`;

/** The bin: a filled square like the reference, beside the total on wide screens. */
export const Bin = styled.button<{ $inline?: boolean }>`
  display: ${({ $inline }) => ($inline ? 'none' : 'grid')};
  place-items: center;
  width: ${({ $inline }) => ($inline ? '34px' : '40px')};
  height: ${({ $inline }) => ($inline ? '34px' : '40px')};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  cursor: pointer;

  &:hover:not(:disabled) { background: ${({ theme }) => theme.colors.primaryHover}; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  ${media.md} { display: ${({ $inline }) => ($inline ? 'grid' : 'none')}; }
`;
