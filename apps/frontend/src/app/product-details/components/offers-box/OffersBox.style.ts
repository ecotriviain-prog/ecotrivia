import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Title = styled.h2`
  ${textStyle('titleMd')}
  margin: 0 0 ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.colors.text};
`;

/** Dashed box, one row per offer. */
export const Box = styled.div`
  border: 1.5px dashed ${({ theme }) => theme.colors.secondaryStrong};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.primaryContainer};
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};

  & + & { border-top: 1.5px dashed ${({ theme }) => theme.colors.secondaryStrong}; }
  p { ${textStyle('bodyMd')} margin: 0; min-width: 0; color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }
  p small { display: block; ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  > small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textSecondary}; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;

export const CopyButton = styled.button`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 ${({ theme }) => theme.space.sm};
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.primary};
  letter-spacing: 0.04em;
  cursor: pointer;

  &:hover { background: ${({ theme }) => theme.colors.primaryContainer}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;
