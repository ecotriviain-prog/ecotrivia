import styled from 'styled-components';
import { textStyle } from '@/theme';

export const SlugPreview = styled.code`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
  overflow-wrap: anywhere;
`;

/** Photo upload beside its explanation; the square preview stays small. */
export const PhotoRow = styled.div`
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: ${({ theme }) => theme.space.lg};
  align-items: start;
`;

export const PhotoHelp = styled.div`
  ${textStyle('bodySm')}
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  justify-items: start;
  padding-top: ${({ theme }) => theme.space.lg};
  color: ${({ theme }) => theme.colors.textSecondary};

  p { margin: 0; }
`;
