import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Section = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  margin: ${({ theme }) => theme.space.xl} 0;
  scroll-margin-top: ${({ theme }) => theme.layout.headerTotalHeight};
`;

export const Head = styled.div`
  h2 { ${textStyle('headlineMd')} margin: 0; text-align: center; color: ${({ theme }) => theme.colors.text}; }
  ${media.sm} { h2 { ${textStyle('headlineSm')} } }
`;

export const StarRow = styled.span`
  display: inline-flex;
  gap: 2px;
  color: ${({ theme }) => theme.colors.outline};

  [data-on] { color: ${({ theme }) => theme.colors.rating}; }
  span { display: inline-flex; }
`;

/** Average on the left, bars in the middle, the button on the right; stacked on phones. */
export const Summary = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.xl};
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  ${media.md} {
    grid-template-columns: auto minmax(0, 1fr);
    > button { grid-column: 1 / -1; justify-self: center; }
  }
  ${media.sm} {
    grid-template-columns: minmax(0, 1fr);
    gap: ${({ theme }) => theme.space.md};
    padding: ${({ theme }) => theme.space.md};
    > button { width: 100%; }
  }
`;

export const Big = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  text-align: center;

  strong { ${textStyle('displaySm')} line-height: 1; color: ${({ theme }) => theme.colors.text}; }
  > span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Bars = styled.ol`
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  max-width: 420px;
  width: 100%;

  li {
    ${textStyle('bodySm')}
    display: grid;
    grid-template-columns: 36px minmax(0, 1fr) 32px;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  li > span:last-child { text-align: right; }
  i {
    display: block;
    height: 8px;
    border-radius: 4px;
    overflow: hidden;
    background: ${({ theme }) => theme.colors.surfaceContainerHigh};
  }
  b { display: block; height: 100%; border-radius: 4px; background: ${({ theme }) => theme.colors.rating}; }

  ${media.sm} { max-width: none; }
`;

export const Empty = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  text-align: center;

  p { ${textStyle('bodyLg')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Tools = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm};

  > span { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.textSecondary}; }
  select { width: auto; min-width: 180px; }
`;

/** The reviews; faded while a new sort loads in their place. */
export const List = styled.ul<{ $stale?: boolean }>`
  opacity: ${({ $stale }) => ($stale ? 0.5 : 1)};
  transition: opacity ${({ theme }) => theme.transition.base};
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  > li { border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
`;

export const Card = styled.article`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.lg} 0;

  h3 { ${textStyle('titleMd')} margin: 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }
  > p { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; max-width: 75ch; }
`;

export const Photos = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm};

  button {
    width: 88px;
    height: 88px;
    padding: 0;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.sm};
    overflow: hidden;
    cursor: zoom-in;
    background: ${({ theme }) => theme.colors.surfaceContainer};
  }
  button:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; }
`;

export const Meta = styled.div`
  ${textStyle('bodySm')}
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.textMuted};

  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; }
`;

export const Verified = styled.span`
  ${textStyle('labelMd')}
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px 8px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};
`;

/** The list couldn't load: what happened and a "Try again". */
export const Problem = styled.div`
  ${textStyle('bodyMd')}
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.errorContainer};
  color: ${({ theme }) => theme.colors.error};
`;

export const Zoom = styled.figure`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  margin: 0;
  padding: ${({ theme }) => theme.space.lg};
  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }

  h2 { ${textStyle('titleMd')} margin: 0; padding-right: ${({ theme }) => theme.space.xxl}; }
  img { display: block; width: 100%; max-height: 75vh; object-fit: contain; border-radius: ${({ theme }) => theme.radius.md}; }
`;

// ─── Form ────────────────────────────────────────────────────────────────────

export const FormBody = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.xl};
  ${media.sm} { padding: ${({ theme }) => `${theme.space.lg} ${theme.space.md}`}; }

  h2 { ${textStyle('headlineSm')} margin: 0; padding-right: ${({ theme }) => theme.space.xxl}; }
  > p { ${textStyle('bodyMd')} margin: -${({ theme }) => theme.space.sm} 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }
  legend, > div > strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.textSecondary}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const StarPicker = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  margin-top: ${({ theme }) => theme.space.xs};

  label {
    position: relative;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    font-size: 32px;
    line-height: 1;
    color: ${({ theme }) => theme.colors.outline};
    cursor: pointer;
  }
  label[data-on] { color: ${({ theme }) => theme.colors.rating}; }
  input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
  label:has(input:focus-visible) { outline: 2px solid ${({ theme }) => theme.colors.primary}; border-radius: ${({ theme }) => theme.radius.sm}; }
  > span { ${textStyle('labelLg')} margin-left: ${({ theme }) => theme.space.sm}; color: ${({ theme }) => theme.colors.textSecondary}; }
  &[aria-invalid='true'] label:not([data-on]) { color: ${({ theme }) => theme.colors.error}; }
`;

export const Counter = styled.span`
  ${textStyle('bodySm')}
  justify-self: end;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const PhotoList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm};
  margin: ${({ theme }) => theme.space.xs} 0 0;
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
  width: 100%;
  height: 100%;
  border: 1px dashed ${({ theme }) => theme.colors.outlineStrong};
  border-radius: ${({ theme }) => theme.radius.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;

  > span { font-size: 24px; line-height: 1; }
  input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
  &:has(input:focus-visible) { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.sm};

  > [data-left] { margin-right: auto; }
  ${media.sm} { > button { flex: 1 1 auto; } }
`;

/** "Reviews come from buyers" message. */
export const Note = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  justify-items: start;
  padding: ${({ theme }) => theme.space.xl};

  h2 { ${textStyle('headlineSm')} margin: 0; padding-right: ${({ theme }) => theme.space.xxl}; }
  p { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  ${media.sm} { padding: ${({ theme }) => `${theme.space.lg} ${theme.space.md}`}; }
`;
