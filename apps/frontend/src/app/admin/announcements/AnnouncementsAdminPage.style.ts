import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Wrapper = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  max-width: 1040px;
`;

export const Header = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.lg};

  ${media.sm} { flex-direction: column; }
`;

export const PreviewCard = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
`;

export const PreviewEmpty = styled.p`
  ${textStyle('bodyMd')}
  padding: ${({ theme }) => theme.space.sm} 0;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
`;

export const Row = styled.li<{ $dimmed: boolean }>`
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};

  > :not(:last-child) { opacity: ${({ $dimmed }) => ($dimmed ? 0.65 : 1)}; }
  &[aria-busy='true'] { opacity: 0.6; }

  ${media.sm} {
    grid-template-columns: auto 1fr;
    > :nth-child(3), > :nth-child(4) { grid-column: 2; justify-self: start; }
  }
`;

export const Order = styled.div`
  display: grid;
  gap: 2px;
`;

export const Message = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  strong {
    ${textStyle('titleMd')}
    color: ${({ theme }) => theme.colors.text};
    overflow-wrap: anywhere;
  }
`;

export const Meta = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
  overflow-wrap: anywhere;
`;

export const RowActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
`;
