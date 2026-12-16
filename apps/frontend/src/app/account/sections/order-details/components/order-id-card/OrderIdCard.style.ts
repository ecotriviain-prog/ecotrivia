import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Card = styled.div`
  display: grid;
  gap: 6px;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
`;

export const Line = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;

  strong { ${textStyle('titleMd')} color: ${({ theme }) => theme.colors.text}; font-weight: 700; }
  span { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const CopyButton = styled.button`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.primaryStrong};
  cursor: pointer;
  &:hover { background: ${({ theme }) => theme.colors.primaryContainer}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;
