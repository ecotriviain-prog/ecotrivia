import styled from 'styled-components';
import { Skeleton } from '@/components/skeleton';
import { media, textStyle } from '@/theme';

/** One centred column that sits above the corner leaves. */
export const Wrapper = styled.div`
  position: relative;
  z-index: 1;
  max-width: 640px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space.lg} 0 ${({ theme }) => theme.space.md};
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  justify-items: center;
`;

export const Hero = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  text-align: center;

  h1 { ${textStyle('displaySm')} margin: ${({ theme }) => theme.space.sm} 0 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  p { ${textStyle('bodyLg')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }

  ${media.sm} { h1 { ${textStyle('headlineMd')} } }
`;

/** Round icon while waiting for payment or after a cancel. */
export const Quiet = styled.div`
  width: 96px;
  height: 96px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.surfaceContainerHigh};
  color: ${({ theme }) => theme.colors.text};
`;

export const PayProblem = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  color: ${({ theme }) => theme.colors.error};
`;

export const Card = styled.section`
  width: 100%;
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.xl};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.md};

  ${media.sm} { padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md}; }
`;

export const CardHead = styled.h2`
  ${textStyle('titleLg')}
  margin: 0;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

/** Order number with a copy button, on a soft green strip. */
export const NumberRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};

  > span { display: grid; min-width: 0; }
  small { ${textStyle('bodySm')} }
  strong { ${textStyle('titleLg')} white-space: nowrap; }

  button {
    ${textStyle('labelLg')}
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.xs};
    flex-shrink: 0;
    padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
    border: 1px solid ${({ theme }) => theme.colors.primary};
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.primary};
    cursor: pointer;
  }
  button:hover { background: ${({ theme }) => theme.colors.surfaceContainer}; }

  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }
`;

export const Sent = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  strong { color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }
`;

/** Payment way and status under the totals. */
export const Details = styled.dl`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  margin: 0;
  padding-top: ${({ theme }) => theme.space.md};
  border-top: 1px dashed ${({ theme }) => theme.colors.outlineVariant};

  dt, dd { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  dd { text-align: right; color: ${({ theme }) => theme.colors.text}; }
  strong { color: ${({ theme }) => theme.colors.primaryStrong}; }
`;

export const Actions = styled.div`
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};

  > button { min-height: 52px; border-radius: ${({ theme }) => theme.radius.md}; }
  /* Pay now, and View my orders, take a full row. */
  > button:only-child, > button:nth-child(odd):last-child { grid-column: 1 / -1; }

  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;



/** A panel's place while the order loads. */
export const ReceiptSkeleton = styled(Skeleton)`
  width: 100%;
  border-radius: ${({ theme }) => theme.radius.lg};
`;
