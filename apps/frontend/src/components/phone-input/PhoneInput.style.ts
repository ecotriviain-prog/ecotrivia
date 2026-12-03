import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Wrapper = styled.div`
  position: relative;

  input { padding-left: 60px; letter-spacing: 0.04em; }
`;

export const Prefix = styled.span`
  ${textStyle('labelLg')}
  position: absolute;
  top: 50%;
  left: 1px;
  transform: translateY(-50%);
  height: calc(100% - 2px);
  display: grid;
  place-items: center;
  width: 48px;
  color: ${({ theme }) => theme.colors.textSecondary};
  border-right: 1px solid ${({ theme }) => theme.colors.outline};
  pointer-events: none;
`;
