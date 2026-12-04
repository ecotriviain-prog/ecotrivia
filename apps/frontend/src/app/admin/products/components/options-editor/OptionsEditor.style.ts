import styled from 'styled-components';
import { textStyle } from '@/theme';

export const List = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0 0 ${({ theme }) => theme.space.sm};
  padding: 0;
  list-style: none;
`;

export const Card = styled.li`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};

  [aria-invalid='true'] { border-color: ${({ theme }) => theme.colors.error}; }
`;

export const Head = styled.div`
  display: grid;
  grid-template-columns: 240px 1fr auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
`;

export const Values = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Value = styled.li`
  display: flex;
  align-items: center;
  gap: 2px;
  width: 210px;

  input[type='color'] {
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    padding: 2px;
    border: 1px solid ${({ theme }) => theme.colors.outline};
    border-radius: 50%;
    background: none;
    cursor: pointer;
    &::-webkit-color-swatch-wrapper { padding: 0; }
    &::-webkit-color-swatch { border: none; border-radius: 50%; }
  }
`;

export const Tools = styled.div`
  display: flex;
  gap: 2px;
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};

  > span { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; margin-right: 4px; }
`;
