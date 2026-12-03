import styled from 'styled-components';
import { media } from '@/theme';

export const Row = styled.div`
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: ${({ theme }) => theme.space.xs};
`;

export const Box = styled.input<{ $filled: boolean }>`
  width: 100%;
  aspect-ratio: 1 / 1.15;
  max-height: 64px;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.headline};
  font-size: 1.75rem;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme, $filled }) => ($filled ? theme.colors.surface : theme.colors.surfaceContainer)};
  border: 1px solid ${({ theme, $filled }) => ($filled ? theme.colors.primary : theme.colors.outline)};
  border-radius: ${({ theme }) => theme.radius.sm};
  caret-color: ${({ theme }) => theme.colors.primary};
  transition: border-color ${({ theme }) => theme.transition.fast}, box-shadow ${({ theme }) => theme.transition.fast};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primaryContainer};
  }

  &[aria-invalid='true'] {
    border-color: ${({ theme }) => theme.colors.error};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.errorContainer};
  }

  ${media.sm} { font-size: 1.4rem; }
`;
