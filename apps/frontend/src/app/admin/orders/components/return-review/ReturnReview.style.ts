import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Card = styled.article<{ $focus?: boolean }>`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  scroll-margin-top: 96px;

  ${({ $focus, theme }) => $focus && `border-color: ${theme.colors.primary}; box-shadow: 0 0 0 3px ${theme.colors.primaryContainer};`}
`;

export const Head = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm};

  h3 { ${textStyle('titleSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; font-variant-numeric: tabular-nums; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Facts = styled.dl`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.xl};
  margin: 0;

  dt { ${textStyle('labelSm')} text-transform: uppercase; letter-spacing: 0.05em; color: ${({ theme }) => theme.colors.textMuted}; }
  dd { ${textStyle('labelLg')} margin: 2px 0 0; color: ${({ theme }) => theme.colors.text}; }
  code { ${textStyle('labelLg')} user-select: all; }
  a { color: ${({ theme }) => theme.colors.primary}; }
`;

export const RefundError = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.errorContainer};
  color: ${({ theme }) => theme.colors.error};
`;

export const Items = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  list-style: none;

  li { display: grid; grid-template-columns: 40px 1fr auto; align-items: center; gap: ${({ theme }) => theme.space.sm}; }
  img, li > span:first-child {
    width: 40px;
    height: 40px;
    border-radius: ${({ theme }) => theme.radius.sm};
    object-fit: cover;
    background: ${({ theme }) => theme.colors.surfaceContainer};
  }
  div { display: grid; min-width: 0; }
  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
  li > span:last-child { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; white-space: nowrap; font-variant-numeric: tabular-nums; }
`;

const Quote = styled.blockquote`
  ${textStyle('bodyMd')}
  display: grid;
  gap: 2px;
  margin: 0;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.sm};
  white-space: pre-line;

  small { ${textStyle('labelSm')} text-transform: uppercase; letter-spacing: 0.05em; }
`;

/** The customer's own words. */
export const CustomerWords = styled(Quote)`
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.text};
  small { color: ${({ theme }) => theme.colors.textMuted}; }
`;

/** What the team told the customer. */
export const TeamNote = styled(Quote)`
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};
`;

export const Photos = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  list-style: none;

  a { display: block; border-radius: ${({ theme }) => theme.radius.sm}; }
  a:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  img {
    display: block;
    width: 112px;
    height: 112px;
    object-fit: cover;
    border-radius: ${({ theme }) => theme.radius.sm};
    border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  }
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
`;

export const History = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: ${({ theme }) => theme.space.sm} 0 0;
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  list-style: none;

  li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 ${({ theme }) => theme.space.xs}; }
  strong { ${textStyle('labelMd')} color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
  p { ${textStyle('bodySm')} flex-basis: 100%; margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; white-space: pre-line; }
`;
