import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Card = styled.li<{ $default: boolean }>`
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.lg};
  border: 1.5px solid ${({ theme, $default }) => ($default ? theme.colors.primary : theme.colors.outlineVariant)};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme, $default }) => ($default ? theme.colors.surfaceContainer : theme.colors.surface)};
  min-width: 0;
`;

export const Top = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm};

  > strong {
    ${textStyle('titleMd')}
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: ${({ theme }) => theme.colors.primaryStrong};
    font-weight: 700;
  }
`;

export const Default = styled.span`
  ${textStyle('labelMd')}
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  font-weight: 700;
`;

export const Lines = styled.address`
  ${textStyle('bodyMd')}
  display: grid;
  align-content: start;
  gap: 2px;
  font-style: normal;
  color: ${({ theme }) => theme.colors.textSecondary};
  overflow-wrap: anywhere;

  strong { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
  span:last-child { display: inline-flex; align-items: center; gap: 6px; margin-top: 4px; }
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
  padding-top: ${({ theme }) => theme.space.sm};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

export const Confirm = styled(Actions)`
  align-items: center;
  span { ${textStyle('labelLg')} flex: 1 1 100%; color: ${({ theme }) => theme.colors.error}; font-weight: 600; }
`;
