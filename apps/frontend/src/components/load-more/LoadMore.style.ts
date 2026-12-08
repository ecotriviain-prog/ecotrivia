import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Wrapper = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.sm};
  margin: ${({ theme }) => theme.space.xl} auto 0;
  width: min(100%, 320px);
  text-align: center;
`;

export const Count = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Bar = styled.div`
  width: 100%;
`;

export const Problem = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.error};
`;

/** Invisible line the observer watches; sits well above the button so the next page loads early. */
export const Sentinel = styled.div`
  height: 1px;
  width: 100%;
`;
