import styled from 'styled-components';
import { textStyle } from '@/theme';

export const OfferHead = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.lg};
`;

export const Offer = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  flex-shrink: 0;
`;

/** Fields side by side. */
export const Inline = styled.div<{ $tight?: boolean }>`
  display: grid;
  grid-template-columns: ${({ $tight }) => ($tight ? 'minmax(0, 1fr) auto minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))')};
  gap: ${({ theme, $tight }) => ($tight ? theme.space.xs : theme.space.md)};
  align-items: ${({ $tight }) => ($tight ? 'center' : 'start')};

  > span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Points = styled.ul`
  ${textStyle('bodySm')}
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding-left: ${({ theme }) => theme.space.lg};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const ZoneTable = styled.table`
  width: 100%;
  border-collapse: collapse;

  th {
    ${textStyle('labelSm')}
    text-align: left;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.textMuted};
    padding: 0 ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.xs};
  }
  td { padding: ${({ theme }) => theme.space.xs}; vertical-align: middle; }
  th:first-child, td:first-child { width: 24%; }
  th:last-child, td:last-child { width: 30%; }
  tbody tr + tr td { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
`;

export const Try = styled.div`
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: ${({ theme }) => theme.space.md};
  align-items: end;
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  p { ${textStyle('bodyMd')} margin: 0 0 10px; color: ${({ theme }) => theme.colors.textSecondary}; }
  strong { color: ${({ theme }) => theme.colors.text}; }
`;

/** Sticks to the bottom while scrolling so Save is always in reach. */
export const SaveBar = styled.div`
  position: sticky;
  bottom: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  gap: ${({ theme }) => theme.space.sm};
  align-items: center;
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.md};
`;

export const Problems = styled.ul`
  ${textStyle('bodySm')}
  margin: 0;
  padding-left: ${({ theme }) => theme.space.lg};
  color: ${({ theme }) => theme.colors.error};
`;
