import styled from 'styled-components';
import { textStyle } from '@/theme';

export const PreviewCard = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  > div:last-child { border-radius: ${({ theme }) => theme.radius.md}; overflow: hidden; }
`;

export const PreviewEmpty = styled.p`
  ${textStyle('bodyMd')}
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textMuted};
`;

/** Desktop + phone thumbnails side by side, in their real shapes. */
export const Thumbs = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};

  img {
    display: block;
    height: 64px;
    border-radius: ${({ theme }) => theme.radius.sm};
    border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
    background: ${({ theme }) => theme.colors.surfaceContainer};
    object-fit: cover;
  }
  img:first-child { width: 192px; }
  img:last-child { width: 51px; }
`;

export const Details = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  strong { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.text}; }
`;
