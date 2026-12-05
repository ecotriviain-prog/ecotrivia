import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Page = styled.div`
  padding: ${({ theme }) => theme.space.xxl} 0 ${({ theme }) => theme.space.lg};

  ${media.sm} { padding-top: ${({ theme }) => theme.space.lg}; }
`;

/** "Cart" over "Return to shop": centred on wide screens, on the left on phones. */
export const Head = styled.header`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  margin-bottom: ${({ theme }) => theme.space.xl};

  h1 { ${textStyle('displaySm')} margin: 0; color: ${({ theme }) => theme.colors.text}; }

  ${media.sm} {
    justify-items: start;
    margin-bottom: ${({ theme }) => theme.space.lg};
    h1 { ${textStyle('headlineLg')} }
  }
`;

export const ShopLink = styled(Link)`
  ${textStyle('bodyLg')}
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  text-underline-offset: 6px;
  text-decoration-color: ${({ theme }) => theme.colors.outline};

  &:hover { text-decoration-color: currentColor; }
`;

/** Column headings; the row layout lives in CartLine. */
export const Columns = styled.div`
  ${textStyle('labelMd')}
  display: grid;
  grid-template-columns: minmax(0, 1fr) 120px 180px 120px;
  gap: ${({ theme }) => theme.space.md};
  padding-bottom: ${({ theme }) => theme.space.sm};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  color: ${({ theme }) => theme.colors.textSecondary};
  letter-spacing: 0.1em;
  text-transform: uppercase;

  span:last-child { text-align: right; }

  ${media.md} {
    grid-template-columns: minmax(0, 1fr) auto;
    span:nth-child(2), span:nth-child(3) { display: none; }
  }
`;

export const Lines = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Problem = styled.p`
  ${textStyle('bodyMd')}
  margin: ${({ theme }) => theme.space.md} 0 0;
  color: ${({ theme }) => theme.colors.error};
`;

/** Subtotal, the note, and a full-width CHECKOUT. */
export const Summary = styled.div`
  display: grid;
  justify-items: end;
  gap: ${({ theme }) => theme.space.sm};
  padding-top: ${({ theme }) => theme.space.xl};

  > button { width: min(100%, 720px); }

  ${media.sm} {
    justify-items: center;
    text-align: center;
    > button { width: 100%; }
  }
`;

export const Subtotal = styled.p`
  ${textStyle('titleLg')}
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.space.lg};
  margin: 0;
  color: ${({ theme }) => theme.colors.text};

  span:first-child { ${textStyle('titleMd')} }
`;

export const Note = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Empty = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.xxxl} 0;
  text-align: center;

  p { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
`;
