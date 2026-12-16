import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Form on the left, summary on the right; one column below 900px. Sits above the corner leaves. */
export const Layout = styled.div`
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(340px, 440px);
  gap: ${({ theme }) => theme.space.xl};
  align-items: start;
  padding: ${({ theme }) => theme.space.sm} 0 ${({ theme }) => theme.space.xxl};

  ${media.md} {
    grid-template-columns: minmax(0, 1fr);
    gap: ${({ theme }) => theme.space.lg};
    padding-bottom: ${({ theme }) => theme.space.lg};
  }
`;

/** Phones and tablets: "Order summary ▾  ₹249" folds the items open above the form. */
export const SummaryBar = styled.div`
  position: relative;
  z-index: 1;
  display: none;
  margin-bottom: ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.sm};

  > button {
    ${textStyle('labelLg')}
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.xs};
    width: 100%;
    min-height: 52px;
    padding: 0 ${({ theme }) => theme.space.md};
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.primary};
    cursor: pointer;

    strong { ${textStyle('titleMd')} margin-left: auto; color: ${({ theme }) => theme.colors.text}; }
  }
  > div {
    display: grid;
    gap: ${({ theme }) => theme.space.md};
    padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  }

  ${media.md} { display: block; }
`;

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  min-width: 0;

  /* Softer, rounded fields than the site default. */
  input:not([type='checkbox']):not([type='radio']), select, textarea {
    border-radius: ${({ theme }) => theme.radius.md};
    border-color: ${({ theme }) => theme.colors.outlineVariant};
    background: ${({ theme }) => theme.colors.background};
  }
  input:not([type='checkbox']):not([type='radio']):focus, select:focus, textarea:focus {
    background: ${({ theme }) => theme.colors.surface};
  }
`;

/**
 * Wide screens: one white card, sections split by thin lines.
 * Phones: no outer card; each section is its own card.
 */
export const Panel = styled.div`
  display: grid;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.xl};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.md};

  > section + section { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }

  ${media.md} {
    gap: ${({ theme }) => theme.space.md};
    padding: 0;
    border: 0;
    background: none;
    box-shadow: none;

    > section + section { border-top: 0; }
  }
`;

export const Section = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  min-width: 0;
  padding: ${({ theme }) => theme.space.lg} 0;

  ${media.md} {
    padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md};
    border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow.sm};
  }
`;

/** Round icon, title with a one-line hint under it, and an optional link on the right (Sign in). */
export const SectionHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};

  > i {
    flex: none;
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primaryContainer};
    color: ${({ theme }) => theme.colors.primary};
  }
  > div { flex: 1; min-width: 0; }
  h2 { ${textStyle('titleLg')} margin: 0; font-weight: 700; color: ${({ theme }) => theme.colors.text}; }
  p { ${textStyle('bodySm')} margin: 2px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  > button {
    ${textStyle('labelLg')}
    padding: 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.primary};
    text-decoration: underline;
    cursor: pointer;
  }
`;

/** A field with a small icon (or flag) inside on the left. */
export const Lead = styled.span`
  position: relative;
  display: block;

  > svg, > span {
    position: absolute;
    top: 50%;
    left: 14px;
    transform: translateY(-50%);
    color: ${({ theme }) => theme.colors.textMuted};
    pointer-events: none;
  }
  > input, > select { padding-left: 44px; }
  & + & { margin-top: ${({ theme }) => theme.space.xs}; }
`;

export const Flag = styled.span`
  font-size: 1.15rem;
  line-height: 1;
`;

/** "✓ We deliver within India only." */
export const Note = styled.p`
  ${textStyle('bodySm')}
  display: flex;
  align-items: center;
  gap: 6px;
  margin: -6px 0 0;
  color: ${({ theme }) => theme.colors.primary};
`;

/** City · State · PIN side by side on wide screens. */
export const Three = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};

  ${media.sm} { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); > :first-child { grid-column: 1 / -1; } }
`;

export const Two = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};

  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;

export const Check = styled.label`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;

  input { width: 18px; height: 18px; margin: 0; accent-color: ${({ theme }) => theme.colors.primary}; }
`;

/** Shipping choice beside the parcel drawing (drawing hidden on small phones). */
export const ShipRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};

  > svg { flex: none; }
  ${media.sm} { > svg { display: none; } }
`;

/** The one shipping method, tinted green, with the delivery estimate under it. */
export const Shipping = styled.div`
  flex: 1;
  min-width: 0;
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border: 1.5px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};

  > div { display: flex; align-items: center; gap: ${({ theme }) => theme.space.sm}; }
  > div > span { ${textStyle('titleSm')} flex: 1; color: ${({ theme }) => theme.colors.text}; }
  > div > strong { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.primary}; }
`;

/** Payment choices: side by side on wide screens when they fit, stacked on phones. */
/** The payment ways as one list, like a big shop's checkout. */
export const Choices = styled.div<{ $count: number }>`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding-top: ${({ theme }) => theme.space.xs};
`;

/** One payment row: round tick, icon, name (and badge) over a hint, logos on the right. */
export const Choice = styled.label<{ $checked?: boolean }>`
  position: relative;
  display: grid;
  grid-template-columns: 22px 42px minmax(0, 1fr) auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border: 1.5px solid ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.outlineVariant)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $checked }) => ($checked ? theme.colors.primaryContainer : theme.colors.surface)};
  box-shadow: ${({ theme, $checked }) => ($checked ? theme.shadow.md : 'none')};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;

  &:hover { border-color: ${({ theme }) => theme.colors.primary}; }
  &:focus-within { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  /* The real radio stays for keyboards and screen readers; the tick is drawn instead. */
  input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
  > span:first-of-type { min-width: 0; display: grid; gap: 2px; }
  > span:last-child:not(:first-of-type) { max-width: 240px; }
  strong { ${textStyle('labelLg')} display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; font-weight: 700; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  strong > mark {
    ${textStyle('labelSm')}
    padding: 2px 8px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
    letter-spacing: 0.02em;
  }

  ${media.sm} {
    grid-template-columns: 22px 42px minmax(0, 1fr);
    gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
    padding: ${({ theme }) => theme.space.md};
    /* Logos drop under the words, lined up with them. */
    > span:last-child:not(:first-of-type) { grid-column: 3 / -1; max-width: none; }
  }
`;

export const ChoiceIcon = styled.i<{ $checked?: boolean }>`
  flex: none;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme, $checked }) => ($checked ? theme.colors.surface : theme.colors.surfaceContainer)};
  color: ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.tertiaryStrong)};
  font-style: normal;
`;

/** Card networks as small text chips (no logos). */
export const Chips = styled.span`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px;

  ${media.sm} { justify-content: flex-start; }

  em {
    ${textStyle('labelMd')}
    padding: 2px 8px;
    border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font-size: 0.6875rem;
    font-style: normal;
    letter-spacing: 0.04em;
  }
`;

/** Round tick: empty ring, or filled green with a check when chosen. */
export const Tick = styled.b<{ $checked?: boolean }>`
  flex: none;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: ${({ theme }) => theme.radius.pill};
  border: 1.5px solid ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.outline)};
  background: ${({ theme, $checked }) => ($checked ? theme.colors.primary : theme.colors.surface)};
  color: ${({ theme }) => theme.colors.onPrimary};
`;

/** Phones, payment step: the shield drawing with the heading beside it. */
export const PayHero = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.sm} 0;

  > svg { flex: none; }
  h2 { ${textStyle('titleLg')} margin: 0; font-weight: 700; color: ${({ theme }) => theme.colors.text}; }
  p { ${textStyle('bodySm')} margin: 4px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  button {
    ${textStyle('labelMd')}
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-top: ${({ theme }) => theme.space.sm};
    padding: 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.primary};
    text-decoration: underline;
    cursor: pointer;
  }

  ${media.sm} { > svg { width: 104px; height: auto; } }
`;

/** Three small reassurances in a soft green strip (phones, payment step). */
export const TrustStrip = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: ${({ theme }) => theme.space.xs} 0 0;
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.xs};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};
  list-style: none;

  li {
    ${textStyle('labelMd')}
    display: grid;
    justify-items: center;
    gap: 4px;
    text-align: center;
    color: ${({ theme }) => theme.colors.text};
  }
  li + li { border-left: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
  svg { color: ${({ theme }) => theme.colors.primary}; }
`;

/** Phones, first step: the Continue to Payment button under the cards. */
export const StepActions = styled.div`
  padding: ${({ theme }) => theme.space.sm} 0 0;

  button { border-radius: ${({ theme }) => theme.radius.pill}; }
`;

/** The summary card: leafy green banner on top, items and the pay button below. */
export const Aside = styled.aside`
  position: sticky;
  top: ${({ theme }) => theme.space.lg};
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.lg};

  ${media.md} { position: static; }
`;

export const Banner = styled.div`
  position: relative;
  display: grid;
  place-items: center;
  height: 132px;
  overflow: hidden;
  background:
    radial-gradient(120% 90% at 50% 0%, ${({ theme }) => theme.colors.primary} 0%, ${({ theme }) => theme.colors.primaryStrong} 70%);
  color: ${({ theme }) => theme.colors.onPrimary};
  border-bottom-left-radius: 50% 18px;
  border-bottom-right-radius: 50% 18px;

  > img { position: absolute; height: auto; filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.35)); }
  > img:first-child { width: 170px; left: -24px; top: -18px; }
  > img:last-of-type { width: 150px; right: -20px; bottom: -30px; transform: rotate(180deg); }
  > div { position: relative; display: grid; justify-items: center; text-align: center; transform: rotate(-4deg); }
  strong { font-family: ${({ theme }) => theme.fonts.script}; font-size: 2.6rem; line-height: 1; font-weight: 600; }
  span { font-family: ${({ theme }) => theme.fonts.script}; font-size: 1.35rem; line-height: 1.2; opacity: 0.95; }
`;

export const SummaryBody = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.xl} ${({ theme }) => theme.space.xl};

  h2 { ${textStyle('titleLg')} margin: 0; font-weight: 700; color: ${({ theme }) => theme.colors.text}; }
  > button { border-radius: ${({ theme }) => theme.radius.md}; min-height: 56px; }

  ${media.sm} { padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md}; }
`;

/** The coupon link on a soft pill. */
export const CouponBox = styled.div`
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.background};
`;

export const Secure = styled.p`
  ${textStyle('bodySm')}
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin: -6px 0 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  svg { color: ${({ theme }) => theme.colors.primary}; }
`;

export const GrandNote = styled.p`
  ${textStyle('labelMd')}
  margin: -12px 0 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Problem = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  color: ${({ theme }) => theme.colors.error};
`;

/** Phones: rolling hills along the bottom of the page. */

