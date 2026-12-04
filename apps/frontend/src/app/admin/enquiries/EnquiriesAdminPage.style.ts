import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Stack = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
  a { overflow-wrap: anywhere; }
`;

export const NoteBox = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};

  textarea { min-height: 64px; resize: vertical; }
`;

export const Actions = styled.div`
  display: grid;
  justify-items: end;
  gap: ${({ theme }) => theme.space.xs};

  select { width: 140px; }
`;

export const Pager = styled.nav`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.sm};
  ${textStyle('labelMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;
