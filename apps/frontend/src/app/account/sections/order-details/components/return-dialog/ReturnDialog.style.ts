import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Head = styled.div`
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.lg} 0;
  h2 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  p { ${textStyle('bodyMd')} margin: 4px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  ${media.sm} { padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md} 0; }
`;

export const Body = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg};
  ${media.sm} { padding: ${({ theme }) => theme.space.md}; gap: ${({ theme }) => theme.space.md}; }
`;

export const Section = styled.fieldset`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  legend { ${textStyle('labelLg')} margin-bottom: ${({ theme }) => theme.space.xs}; padding: 0; color: ${({ theme }) => theme.colors.text}; font-weight: 600; }
  legend small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; font-weight: 400; }
  textarea { resize: vertical; }
`;

export const Lines = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Line = styled.li<{ $on: boolean; $off: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.sm};
  border: 1.5px solid ${({ theme, $on }) => ($on ? theme.colors.primaryStrong : theme.colors.outlineVariant)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $on }) => ($on ? theme.colors.primaryContainer : theme.colors.surface)};
  opacity: ${({ $off }) => ($off ? 0.7 : 1)};

  > label {
    display: flex;
    flex: 1 1 220px;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    min-width: 0;
    cursor: ${({ $off }) => ($off ? 'default' : 'pointer')};
  }
  input { flex: none; width: 18px; height: 18px; margin: 0; accent-color: ${({ theme }) => theme.colors.primary}; }
  img, label > span[aria-hidden] {
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: ${({ theme }) => theme.radius.sm};
    object-fit: cover;
    background: ${({ theme }) => theme.colors.surfaceContainer};
  }
  label > span[aria-hidden] { display: grid; place-items: center; color: ${({ theme }) => theme.colors.primaryStrong}; }
  label > span:last-child { display: grid; gap: 2px; min-width: 0; }
  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; font-weight: 600; overflow-wrap: anywhere; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Tag = styled.span`
  ${textStyle('labelSm')}
  margin-left: 6px;
  padding: 1px 8px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  color: ${({ theme }) => theme.colors.onSecondaryContainer};
`;

export const Choices = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.xs};
  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;

export const Choice = styled.label<{ $on: boolean }>`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  min-height: 44px;
  padding: 0 ${({ theme }) => theme.space.sm};
  border: 1.5px solid ${({ theme, $on }) => ($on ? theme.colors.primaryStrong : theme.colors.outlineVariant)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $on }) => ($on ? theme.colors.primaryContainer : theme.colors.surface)};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  input { flex: none; width: 18px; height: 18px; margin: 0; accent-color: ${({ theme }) => theme.colors.primary}; }
  &:has(input:focus-visible) { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Note = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Photos = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  list-style: none;

  li { position: relative; width: 88px; height: 88px; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: ${({ theme }) => theme.radius.sm}; }
  li > button { position: absolute; top: 4px; right: 4px; background: ${({ theme }) => theme.colors.surface}; }
`;

export const PhotoAdd = styled.label`
  position: relative;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 2px;
  width: 100%;
  height: 100%;
  border: 1px dashed ${({ theme }) => theme.colors.outlineStrong};
  border-radius: ${({ theme }) => theme.radius.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  small { ${textStyle('bodySm')} }
  input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
  &:has(input:focus-visible) { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Money = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.textSecondary};
  svg { flex: none; margin-top: 2px; color: ${({ theme }) => theme.colors.primaryStrong}; }
  strong { color: ${({ theme }) => theme.colors.text}; }
`;

export const Foot = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  ${media.sm} { > * { flex: 1; } }
`;
