import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { textStyle } from '@/theme';

export const BackLink = styled(Link)`
  ${textStyle('labelMd')}
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.colors.textSecondary};
  text-decoration: none;
  &:hover { color: ${({ theme }) => theme.colors.primary}; }
`;

export const Kind = styled.small`
  display: inline-flex;
  align-items: center;
  gap: 4px;
`;
