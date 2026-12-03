import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Wrapper = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  align-content: start;
`;

export const Label = styled.div`
  ${textStyle('labelLg')}
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.text};

  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

/** Drop area / preview, drawn in the banner's real shape. */
export const Frame = styled.div<{ $ratio: number; $drag: boolean; $filled: boolean }>`
  position: relative;
  aspect-ratio: ${({ $ratio }) => $ratio};
  border-radius: ${({ theme }) => theme.radius.md};
  overflow: hidden;
  border: 2px ${({ $filled }) => ($filled ? 'solid' : 'dashed')}
    ${({ theme, $drag }) => ($drag ? theme.colors.primary : theme.colors.outline)};
  background: ${({ theme, $drag }) => ($drag ? theme.colors.primaryContainer : theme.colors.surfaceContainer)};
  transition: border-color ${({ theme }) => theme.transition.fast}, background ${({ theme }) => theme.transition.fast};

  img { display: block; width: 100%; height: 100%; object-fit: cover; }
`;

/** The whole empty frame is the button. */
export const DropButton = styled.button`
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.md};
  border: none;
  background: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
  cursor: pointer;

  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.primary}; }
  span { ${textStyle('bodySm')} }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: -3px; }
  &:disabled { cursor: progress; }
`;

export const Busy = styled.div`
  ${textStyle('labelLg')}
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  background: ${({ theme }) => theme.colors.surface}D9;
  color: ${({ theme }) => theme.colors.primary};
`;

export const Bar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm};
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Rules = styled.ul`
  ${textStyle('bodySm')}
  margin: 0;
  padding-left: 18px;
  color: ${({ theme }) => theme.colors.textMuted};

  strong { color: ${({ theme }) => theme.colors.text}; font-weight: 600; }
`;

export const Note = styled.p<{ $tone: 'error' | 'info' }>`
  ${textStyle('bodySm')}
  color: ${({ theme, $tone }) => ($tone === 'error' ? theme.colors.error : theme.colors.textSecondary)};
`;
