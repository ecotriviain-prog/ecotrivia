import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Box = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};

  > h2 { ${textStyle('titleLg')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  > p { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }

  @media (max-width: 480px) { padding: ${({ theme }) => theme.space.md}; }
`;

export const Ticks = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: ${({ theme }) => theme.space.xs} 0 0;
  padding: 0;
  list-style: none;

  li {
    ${textStyle('bodyMd')}
    display: flex;
    align-items: flex-start;
    gap: ${({ theme }) => theme.space.sm};
    color: ${({ theme }) => theme.colors.text};
    overflow-wrap: anywhere;
    min-width: 0;
  }
  svg {
    flex-shrink: 0;
    margin-top: 2px;
    padding: 2px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
  }
`;

export const Note = styled.p`
  ${textStyle('labelLg')}
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
`;

export const Folds = styled.div`
  margin-top: ${({ theme }) => theme.space.xs};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};
`;

export const Fold = styled.details`
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  &:last-child { border-bottom: 0; }

  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({ theme }) => theme.space.sm};
    padding: ${({ theme }) => theme.space.sm} 0;
    min-height: 44px;
    cursor: pointer;
    list-style: none;

    &::-webkit-details-marker { display: none; }
    &:hover h3 { color: ${({ theme }) => theme.colors.primary}; }
    &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
    svg { flex-shrink: 0; transition: transform ${({ theme }) => theme.transition.base}; color: ${({ theme }) => theme.colors.textSecondary}; }
  }
  &[open] summary svg { transform: rotate(180deg); }
  h3 { ${textStyle('titleSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }

  ol {
    display: grid;
    gap: ${({ theme }) => theme.space.xs};
    margin: 0 0 ${({ theme }) => theme.space.md};
    padding-left: ${({ theme }) => theme.space.lg};
  }
  li { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
`;
