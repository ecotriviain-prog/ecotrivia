import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
`;

export const Hint = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Captcha = styled.div`
  &:empty { display: none; }
`;
