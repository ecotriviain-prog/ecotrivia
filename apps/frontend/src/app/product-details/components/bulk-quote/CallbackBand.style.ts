import styled from 'styled-components';
import { media, textStyle } from '@/theme';
import { Done } from './BulkQuote.style';

/** Full-width warm band with the call-back form, like a section of its own. */
export const Band = styled.section`
  padding: ${({ theme }) => theme.space.xxl} 0;
  background: ${({ theme }) => theme.colors.surfaceContainer};
  scroll-margin-top: ${({ theme }) => theme.layout.headerTotalHeight};

  ${media.sm} { padding: ${({ theme }) => theme.space.xl} 0; }
`;

export const Intro = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin-bottom: ${({ theme }) => theme.space.lg};
  text-align: center;

  h2 { ${textStyle('displaySm')} margin: 0; color: ${({ theme }) => theme.colors.primary}; overflow-wrap: anywhere; }
  p { ${textStyle('bodyLg')} margin: 0 auto; max-width: 60ch; color: ${({ theme }) => theme.colors.text}; }
  ${media.sm} { h2 { ${textStyle('headlineMd')} } }
`;

export const FormGrid = styled.form`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.md};
  max-width: 1000px;
  margin: 0 auto;

  > fieldset, > [data-wide] { grid-column: 1 / -1; }
  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;

export const Choices = styled.fieldset`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;

  legend { ${textStyle('labelLg')} padding: 0; margin-bottom: ${({ theme }) => theme.space.xs}; color: ${({ theme }) => theme.colors.text}; }
  div { display: flex; flex-wrap: wrap; gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.lg}; }
  label {
    ${textStyle('bodyMd')}
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.xs};
    min-height: 40px;
    color: ${({ theme }) => theme.colors.text};
    cursor: pointer;
  }
  input { width: 18px; height: 18px; margin: 0; accent-color: ${({ theme }) => theme.colors.primary}; }
`;

export const Send = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};

  > button { width: 100%; }
`;

export const Thanks = styled(Done)`
  max-width: 640px;
  margin: 0 auto;
`;
