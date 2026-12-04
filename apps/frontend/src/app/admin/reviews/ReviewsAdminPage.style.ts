import styled from 'styled-components';
import { textStyle } from '@/theme';

export const What = styled.div`
  display: grid;
  gap: 4px;
  min-width: 0;

  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; }
  p {
    ${textStyle('bodySm')}
    margin: 0;
    color: ${({ theme }) => theme.colors.textSecondary};
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
  }
`;

export const Thumbs = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.xs};
  margin-top: 4px;

  a { display: block; width: 44px; height: 44px; border-radius: ${({ theme }) => theme.radius.sm}; overflow: hidden; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; }
`;

export const Who = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
`;

export const Actions = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Pager = styled.nav`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.sm};
  ${textStyle('labelMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;
