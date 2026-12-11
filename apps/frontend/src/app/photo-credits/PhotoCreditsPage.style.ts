import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Page = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  max-width: 880px;
  padding: ${({ theme }) => theme.space.xxl} 0;

  > p { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const List = styled.ul`
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Row = styled.li`
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.sm} 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  img { width: 56px; height: 56px; object-fit: cover; border-radius: ${({ theme }) => theme.radius.sm}; display: block; }
  p { ${textStyle('bodySm')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
  p a { color: inherit; text-decoration: underline; }
`;

export const Name = styled(Link)`
  ${textStyle('titleSm')}
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;
  &:hover { text-decoration: underline; }
`;

export const Count = styled.p`
  ${textStyle('bodySm')}
  margin: -${({ theme }) => theme.space.sm} 0 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
