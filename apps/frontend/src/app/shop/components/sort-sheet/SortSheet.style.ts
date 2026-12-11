import styled from 'styled-components';
import { textStyle } from '@/theme';

/** Matches the FILTER button on the other side of the bar. */
export const Trigger = styled.button`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  min-width: 0;
  min-height: 40px;
  padding: 0 0 0 ${({ theme }) => theme.space.sm};
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;

  > span { letter-spacing: 0.08em; text-transform: uppercase; }
  small {
    ${textStyle('bodySm')}
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  svg { flex-shrink: 0; }

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Options = styled.ul`
  list-style: none;
  margin: 0;
  padding: ${({ theme }) => theme.space.xs} 0;
`;

export const Option = styled.button`
  ${textStyle('bodyLg')}
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 52px;
  padding: 0 ${({ theme }) => theme.space.md};
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.text};
  text-align: left;
  cursor: pointer;

  &[aria-pressed='true'] {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.primaryContainer}66;
  }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: -2px; }
`;
