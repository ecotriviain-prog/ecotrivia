import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Grid = styled.ol`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.md};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Tile = styled.li<{ $dragging: boolean; $over: boolean }>`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  align-content: start;
  opacity: ${({ $dragging }) => ($dragging ? 0.4 : 1)};
  outline: ${({ theme, $over }) => ($over ? `2px dashed ${theme.colors.primary}` : 'none')};
  outline-offset: 4px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

export const Square = styled.div`
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  cursor: grab;

  img { display: block; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
  &:active { cursor: grabbing; }
`;

export const MainTag = styled.span`
  ${textStyle('labelSm')}
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 3px 8px;
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  text-transform: uppercase;
`;

export const PhotoNumber = styled.span`
  ${textStyle('labelSm')}
  position: absolute;
  top: 8px;
  left: 8px;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  box-shadow: ${({ theme }) => theme.shadow.sm};
`;

/** Move / remove buttons over the photo's bottom edge. */
export const Tools = styled.div`
  position: absolute;
  right: 6px;
  bottom: 6px;
  left: 6px;
  display: flex;
  justify-content: space-between;
  gap: 4px;

  > div { display: flex; gap: 4px; }
  button { background: ${({ theme }) => theme.colors.surface}; box-shadow: ${({ theme }) => theme.shadow.sm}; }
`;

export const AddTile = styled.li`
  display: grid;
  align-content: start;
`;

export const AddButton = styled.button<{ $drag: boolean }>`
  display: grid;
  place-content: center;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  aspect-ratio: 1;
  padding: ${({ theme }) => theme.space.md};
  border: 2px dashed ${({ theme, $drag }) => ($drag ? theme.colors.primary : theme.colors.outline)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $drag }) => ($drag ? theme.colors.primaryContainer : theme.colors.surfaceContainer)};
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
  cursor: pointer;

  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.primary}; }
  span { ${textStyle('bodySm')} }
  &:disabled { cursor: progress; opacity: 0.7; }
`;

export const AltInput = styled.input`
  ${textStyle('bodySm')}
  width: 100%;
  min-height: 34px;
  padding: 0 ${({ theme }) => theme.space.xs};
  border: 1px solid ${({ theme }) => theme.colors.outline};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};

  &:focus { outline: none; border-color: ${({ theme }) => theme.colors.primary}; box-shadow: inset 0 0 0 1px ${({ theme }) => theme.colors.primary}; }
  &[aria-invalid='true'] { border-color: ${({ theme }) => theme.colors.error}; }
`;

export const Rules = styled.p`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};

  strong { color: ${({ theme }) => theme.colors.text}; font-weight: 600; }
`;

export const Messages = styled.ul`
  ${textStyle('bodySm')}
  display: grid;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;

  li[data-tone='error'] { color: ${({ theme }) => theme.colors.error}; }
  li[data-tone='info'] { color: ${({ theme }) => theme.colors.textSecondary}; }
`;

/** A borrowed photo's author and licence (read-only; it travels with the photo). */
export const CreditLine = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.textMuted};

  a { color: inherit; text-decoration: underline; }
`;
