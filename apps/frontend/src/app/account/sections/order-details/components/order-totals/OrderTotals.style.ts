import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Box = styled.section`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};

  h3 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }
`;

export const Rows = styled.dl`
  display: grid;
  gap: 10px;
  margin: 0;
`;

export const Row = styled.div<{ $saving?: boolean }>`
  ${textStyle('bodyLg')}
  display: flex;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};
  dt { color: ${({ theme }) => theme.colors.textSecondary}; }
  dd { margin: 0; font-weight: 600; color: ${({ theme, $saving }) => ($saving ? theme.colors.primary : theme.colors.text)}; }
  ${media.sm} { ${textStyle('bodyMd')} }
`;

export const TotalRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-top: ${({ theme }) => theme.space.md};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  span { ${textStyle('titleLg')} color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
  strong { ${textStyle('headlineSm')} color: ${({ theme }) => theme.colors.primaryStrong}; font-weight: 700; }
`;

export const Payment = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.primaryStrong};

  div { display: grid; }
  strong { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
  span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
`;
