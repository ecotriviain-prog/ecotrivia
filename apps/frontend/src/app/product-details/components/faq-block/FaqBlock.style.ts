import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Block = styled.section<{ $photo: boolean }>`
  display: grid;
  grid-template-columns: ${({ $photo }) => ($photo ? 'minmax(0, 5fr) minmax(0, 6fr)' : 'minmax(0, 1fr)')};
  align-items: start;
  gap: ${({ theme }) => theme.space.xxl};
  padding: ${({ theme }) => theme.space.xxl} 0;

  ${media.md} { grid-template-columns: minmax(0, 1fr); gap: ${({ theme }) => theme.space.lg}; }
  ${media.sm} { padding: ${({ theme }) => theme.space.xl} 0; }
`;

export const Photo = styled.div`
  aspect-ratio: 1;
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.secondaryContainer};

  img { display: block; width: 100%; height: 100%; object-fit: cover; }
  ${media.md} { display: none; }
`;

export const Title = styled.h2`
  ${textStyle('displaySm')}
  font-weight: 600;
  margin: 0 0 ${({ theme }) => theme.space.md};
  color: ${({ theme }) => theme.colors.text};
`;

export const List = styled.div`
  display: grid;

  details { border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({ theme }) => theme.space.md};
    padding: ${({ theme }) => theme.space.md} 0;
    cursor: pointer;
    list-style: none;
    color: ${({ theme }) => theme.colors.text};

    &::-webkit-details-marker { display: none; }
    &:hover h3 { color: ${({ theme }) => theme.colors.primary}; }
    &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
    svg { flex-shrink: 0; transition: transform ${({ theme }) => theme.transition.base}; color: ${({ theme }) => theme.colors.textSecondary}; }
  }
  details[open] summary svg { transform: rotate(180deg); }
  h3 { ${textStyle('titleMd')} margin: 0; overflow-wrap: anywhere; }
  p {
    ${textStyle('bodyMd')}
    margin: 0 0 ${({ theme }) => theme.space.md};
    color: ${({ theme }) => theme.colors.textSecondary};
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
`;
