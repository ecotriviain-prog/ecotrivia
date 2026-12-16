import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

export const Steps = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
`;

/** Each step draws the line to the next one; the line is green once the next step is reached. */
export const Step = styled.li<{ $done: boolean; $lineDone: boolean }>`
  position: relative;
  display: grid;
  justify-items: center;
  gap: 2px;
  text-align: center;

  &:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 15px;
    left: calc(50% + 20px);
    right: calc(-50% + 20px);
    height: 3px;
    border-radius: 2px;
    background: ${({ theme, $lineDone }) => ($lineDone ? theme.colors.primary : theme.colors.outline)};
  }

  strong {
    ${textStyle('labelLg')}
    margin-top: 6px;
    color: ${({ theme, $done }) => ($done ? theme.colors.text : theme.colors.textMuted)};
  }
  > span:last-child { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }

  ${media.sm} {
    strong { ${textStyle('labelSm')} font-size: 11.5px; letter-spacing: 0; }
    > span:last-child { font-size: 11px; }
    &:not(:last-child)::after { top: 13px; left: calc(50% + 17px); right: calc(-50% + 17px); }
  }
`;

export const Dot = styled.span<{ $done: boolean }>`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  ${({ theme, $done }) =>
    $done
      ? css`background: ${theme.colors.primary}; color: ${theme.colors.onPrimary};`
      : css`background: ${theme.colors.surface}; color: ${theme.colors.textMuted}; box-shadow: inset 0 0 0 2px ${theme.colors.outline};`}

  ${media.sm} { width: 28px; height: 28px; svg { width: 14px; height: 14px; } }
`;
