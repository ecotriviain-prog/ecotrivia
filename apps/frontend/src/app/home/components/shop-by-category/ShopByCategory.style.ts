import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: ${({ theme }) => theme.space.md};
`;

export const Tile = styled(Link)`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 1px solid transparent;
  text-align: center;
  transition: border-color ${({ theme }) => theme.transition.fast}, transform ${({ theme }) => theme.transition.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    transform: translateY(-2px);
  }
`;

export const Emblem = styled.span`
  width: 64px;
  height: 64px;
  display: grid;
  place-items: center;
  font-size: 1.9rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.secondaryContainer};
`;

export const Name = styled.span`
  ${textStyle('titleSm')}
  color: ${({ theme }) => theme.colors.text};
`;
