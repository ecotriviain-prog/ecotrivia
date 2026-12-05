import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** Form on the left, order summary on a grey panel to the right; one column (summary last) below 900px. */
export const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(340px, 440px);
  gap: ${({ theme }) => theme.space.xxl};
  align-items: start;
  padding: ${({ theme }) => theme.space.xl} 0 ${({ theme }) => theme.space.xxl};

  ${media.md} {
    grid-template-columns: minmax(0, 1fr);
    gap: ${({ theme }) => theme.space.xl};
    padding-top: ${({ theme }) => theme.space.lg};
  }
`;

/** Phones and tablets: "Order summary ▾  ₹249" folds the items open above the form. */
export const SummaryBar = styled.div`
  display: none;
  margin: 0 calc(-1 * ${({ theme }) => theme.layout.gutter});
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  > button {
    ${textStyle('bodyLg')}
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.xs};
    width: 100%;
    min-height: 56px;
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
  ${media.sm} { margin: 0 calc(-1 * ${({ theme }) => theme.space.md}); }
`;

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.xl};
  min-width: 0;
`;

export const Section = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 0;
`;

export const SectionHead = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: ${({ theme }) => theme.space.md};

  h2 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  button {
    ${textStyle('bodyMd')}
    padding: 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.primary};
    text-decoration: underline;
    cursor: pointer;
  }
  span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
`;

/** City · State · PIN side by side on wide screens. */
export const Three = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};

  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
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

/** A bordered stack of choices; the chosen one is outlined and tinted (shipping and payment). */
export const Choices = styled.div`
  display: grid;
  border: 1px solid ${({ theme }) => theme.colors.outline};
  border-radius: ${({ theme }) => theme.radius.md};
  overflow: hidden;
`;

export const Choice = styled.label<{ $checked?: boolean }>`
  ${textStyle('bodyLg')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  min-height: 56px;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  background: ${({ theme, $checked }) => ($checked ? theme.colors.primaryContainer : theme.colors.surface)};
  box-shadow: ${({ theme, $checked }) => ($checked ? `inset 0 0 0 1px ${theme.colors.primary}` : 'none')};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;

  & + & { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
  input { width: 18px; height: 18px; margin: 0; accent-color: ${({ theme }) => theme.colors.primary}; }
  > span { flex: 1; min-width: 0; display: grid; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  strong { ${textStyle('titleSm')} }
`;

/** Shipping: one method, with its price and the delivery estimate under it. */
export const Shipping = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};

  > div { display: flex; justify-content: space-between; gap: ${({ theme }) => theme.space.md}; }
  > div span { ${textStyle('bodyLg')} color: ${({ theme }) => theme.colors.text}; }
  > div strong { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; }
`;

/** The grey order-summary panel; sticks beside the form on wide screens. */
export const Aside = styled.aside`
  position: sticky;
  top: ${({ theme }) => theme.space.lg};
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.xl};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  h2 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; }

  ${media.md} {
    position: static;
    padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md};
  }
`;

export const Problem = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  color: ${({ theme }) => theme.colors.error};
`;

export const Small = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
