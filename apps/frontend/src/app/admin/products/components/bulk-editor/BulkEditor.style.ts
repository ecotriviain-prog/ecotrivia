import styled from 'styled-components';
import { textStyle } from '@/theme';
import { Hint } from '../../../shared/AdminUi.style';

export const Body = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  margin-top: ${({ theme }) => theme.space.md};
`;

export const Bands = styled.table`
  width: 100%;
  border-collapse: collapse;

  th {
    ${textStyle('labelMd')}
    text-align: left;
    color: ${({ theme }) => theme.colors.textSecondary};
    padding: 0 ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.xs} 0;
  }
  td { padding: 0 ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.xs} 0; vertical-align: middle; }
  input { width: 110px; }
  td:last-child { width: 40px; }
`;

export const UnitPrice = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
`;

export const Perks = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.xs};
`;

export const Label = styled.p`
  ${textStyle('labelLg')}
  margin: 0 0 ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.colors.text};
`;

/** Help text on its own line under the bands / perks. */
export const Note = styled(Hint)`
  display: block;
  margin-top: ${({ theme }) => theme.space.xs};
`;
