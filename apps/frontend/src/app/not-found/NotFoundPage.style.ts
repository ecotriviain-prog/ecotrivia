import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Wrapper = styled.div`
  min-height: 60vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: ${({ theme }) => theme.space.md};
  text-align: center;
  padding: ${({ theme }) => theme.space.xxl} 0;
`;

export const Code = styled.p`
  ${textStyle('displayLg')}
  font-size: clamp(5rem, 14vw, 9rem);
  line-height: 1;
  color: ${({ theme }) => theme.colors.secondary};
`;
