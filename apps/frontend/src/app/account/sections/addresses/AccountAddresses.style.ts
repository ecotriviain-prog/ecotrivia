import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Grid = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: ${({ theme }) => theme.space.md};
`;

/** A dashed tile at the end of the list for adding one more. */
export const AddCard = styled.button`
  ${textStyle('titleSm')}
  display: grid;
  place-items: center;
  align-content: center;
  gap: ${({ theme }) => theme.space.xs};
  width: 100%;
  height: 100%;
  min-height: 190px;
  border: 2px dashed ${({ theme }) => theme.colors.outline};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: transparent;
  color: ${({ theme }) => theme.colors.primaryStrong};
  font-weight: 700;
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast}, border-color ${({ theme }) => theme.transition.fast};

  &:hover { background: ${({ theme }) => theme.colors.surfaceContainer}; border-color: ${({ theme }) => theme.colors.primary}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;
