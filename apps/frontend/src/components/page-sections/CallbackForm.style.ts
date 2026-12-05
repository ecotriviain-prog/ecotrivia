import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const FormGrid = styled.form`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.md};
  max-width: 820px;
  margin: 0 auto;

  > [data-wide] { grid-column: 1 / -1; }
  label { color: var(--section-fg); }
  ${media.sm} { grid-template-columns: minmax(0, 1fr); }
`;

export const Send = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};

  > button { width: 100%; }
`;

export const Thanks = styled.div`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.sm};
  max-width: 640px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};
  color: ${({ theme }) => theme.colors.onPrimaryContainer};

  svg { flex-shrink: 0; margin-top: 2px; }
  p { margin: 0; overflow-wrap: anywhere; }
  strong { display: block; }
`;
