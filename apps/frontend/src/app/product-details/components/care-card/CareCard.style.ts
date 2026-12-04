import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Card = styled.section`
  display: grid;
  grid-template-columns: minmax(110px, auto) minmax(0, 1fr);
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.secondaryContainer};

  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
    margin: 0;
  }

  @media (max-width: 480px) { grid-template-columns: minmax(0, 1fr); }
`;

export const Title = styled.h2`
  ${textStyle('titleLg')}
  margin: 0;
  max-width: 9ch;
  color: ${({ theme }) => theme.colors.text};

  @media (max-width: 480px) { max-width: none; }
`;

export const Item = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 0;

  > svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  dt { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; }
  dd { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
`;
