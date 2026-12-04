import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Band = styled.section`
  padding: ${({ theme }) => theme.space.xxl} 0;
  background: ${({ theme }) => theme.colors.primaryStrong};
  color: ${({ theme }) => theme.colors.onPrimary};

  ${media.sm} { padding: ${({ theme }) => theme.space.xl} 0; }
`;

export const Inner = styled.div<{ $photo: boolean }>`
  display: grid;
  grid-template-columns: ${({ $photo }) => ($photo ? 'minmax(0, 1fr) minmax(0, 1fr)' : 'minmax(0, 1fr)')};
  align-items: center;
  gap: ${({ theme }) => theme.space.xxl};

  ${media.md} { grid-template-columns: minmax(0, 1fr); gap: ${({ theme }) => theme.space.lg}; }
`;

export const Photo = styled.div`
  aspect-ratio: 1;
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.secondaryContainer};

  img { display: block; width: 100%; height: 100%; object-fit: cover; }
  ${media.md} { max-width: 520px; width: 100%; justify-self: center; }
`;

export const Title = styled.h2`
  ${textStyle('displayMd')}
  font-weight: 600;
  margin: 0 0 ${({ theme }) => theme.space.lg};
  overflow-wrap: anywhere;

  em { display: block; font-style: italic; }
  ${media.sm} { ${textStyle('headlineLg')} }
`;

export const List = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    ${textStyle('bodyLg')}
    display: flex;
    align-items: flex-start;
    gap: ${({ theme }) => theme.space.sm};
    color: ${({ theme }) => theme.colors.tertiaryContainer};
    overflow-wrap: anywhere;
    min-width: 0;
  }
  svg { flex-shrink: 0; margin-top: 3px; }
`;
