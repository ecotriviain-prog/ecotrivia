import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Lines = styled.ul`
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr) auto;
    align-items: center;
    gap: ${({ theme }) => theme.space.md};
    padding: ${({ theme }) => theme.space.sm} 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  }
`;

export const LineThumb = styled.span`
  width: 56px;
  height: 56px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  img { width: 100%; height: 100%; object-fit: cover; display: block; }
`;

export const LineName = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  a, strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }
  a:hover { color: ${({ theme }) => theme.colors.primary}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const LineMoney = styled.div`
  ${textStyle('bodyMd')}
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.textSecondary};

  strong { display: block; ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; }
`;

export const Totals = styled.dl`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 4px ${({ theme }) => theme.space.lg};
  justify-self: end;
  min-width: 260px;
  margin: 0;
  font-variant-numeric: tabular-nums;

  dt { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; }
  dd { ${textStyle('bodyMd')} margin: 0; text-align: right; color: ${({ theme }) => theme.colors.text}; }
  dt:last-of-type, dd:last-of-type { ${textStyle('titleMd')} color: ${({ theme }) => theme.colors.text}; padding-top: 4px; }
`;

export const Timeline = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: grid;
    grid-template-columns: 12px 1fr;
    gap: 2px ${({ theme }) => theme.space.sm};
  }
  li::before {
    content: '';
    grid-row: span 3;
    width: 10px;
    height: 10px;
    margin-top: 6px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.primary};
  }
  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
  p { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; white-space: pre-line; }
`;

export const Facts = styled.dl`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;

  dt { ${textStyle('labelSm')} text-transform: uppercase; letter-spacing: 0.05em; color: ${({ theme }) => theme.colors.textMuted}; }
  dd { ${textStyle('bodyMd')} margin: 2px 0 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; white-space: pre-line; }
  a { color: ${({ theme }) => theme.colors.primary}; }
`;

export const NextSteps = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Final = styled.p`
  ${textStyle('bodyMd')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

/** The gift message as the recipient will read it. */
export const GiftCard = styled.blockquote`
  ${textStyle('bodyLg')}
  margin: 0;
  padding: ${({ theme }) => theme.space.md};
  border-left: 3px solid ${({ theme }) => theme.colors.tertiary};
  background: ${({ theme }) => theme.colors.tertiaryContainer};
  color: ${({ theme }) => theme.colors.text};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

export const GiftHeading = styled.h2`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.colors.tertiaryStrong};
`;

export const RefundList = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  list-style: none;

  li { display: grid; gap: 2px; }
  li > div { display: flex; align-items: center; gap: ${({ theme }) => theme.space.sm}; }
  strong { ${textStyle('titleSm')} font-variant-numeric: tabular-nums; color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
  a { display: inline-flex; align-items: center; gap: 4px; color: ${({ theme }) => theme.colors.primary}; }
`;

export const RefundError = styled.p`
  ${textStyle('bodySm')}
  margin: 2px 0 0;
  color: ${({ theme }) => theme.colors.error};
`;
