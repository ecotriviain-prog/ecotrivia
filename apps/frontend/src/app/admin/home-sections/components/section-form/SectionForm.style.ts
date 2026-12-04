import styled from 'styled-components';
import { textStyle } from '@/theme';

export const KindGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};
`;

export const KindButton = styled.button`
  display: grid;
  gap: ${({ theme }) => theme.space.xxs};
  text-align: left;
  padding: ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme }) => theme.colors.outline};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  cursor: pointer;

  strong {
    ${textStyle('titleMd')}
    color: ${({ theme }) => theme.colors.text};
  }
  span {
    ${textStyle('bodySm')}
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.primaryContainer};
  }
`;

export const Block = styled.fieldset`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  border: none;
  justify-items: stretch;

  & > button {
    justify-self: start;
  }
`;

export const BlockTitle = styled.legend`
  ${textStyle('titleSm')}
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: ${({ theme }) => theme.space.xs};
`;

export const ItemCard = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
`;

export const ItemHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  strong {
    ${textStyle('titleSm')}
  }
  span {
    display: flex;
    gap: ${({ theme }) => theme.space.xxs};
  }
`;

export const ImageRow = styled.div<{ $wide: boolean }>`
  display: grid;
  grid-template-columns: ${({ $wide }) => ($wide ? 'minmax(0, 2.4fr) minmax(0, 1fr)' : 'minmax(0, 300px)')};
  gap: ${({ theme }) => theme.space.lg};
  align-items: start;
`;

export const ColumnRow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 320px) auto;
  gap: ${({ theme }) => theme.space.xs};
  align-items: center;
`;

export const Cells = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: ${({ theme }) => theme.space.sm};
`;

export const Cell = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xxs};

  span {
    ${textStyle('labelMd')}
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

export const ToggleRow = styled.label`
  ${textStyle('labelLg')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.text};
`;

export const Problems = styled.div`
  ${textStyle('bodySm')}
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.errorContainer};
  color: ${({ theme }) => theme.colors.error};

  ul {
    margin: ${({ theme }) => theme.space.xxs} 0 0;
    padding-left: ${({ theme }) => theme.space.lg};
  }
`;
