import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Actions = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Pager = styled.nav`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.sm};
  ${textStyle('labelMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;
