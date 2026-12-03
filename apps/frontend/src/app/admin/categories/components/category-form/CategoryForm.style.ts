import styled from 'styled-components';
import { textStyle } from '@/theme';

export const SlugPreview = styled.code`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
  overflow-wrap: anywhere;
`;
