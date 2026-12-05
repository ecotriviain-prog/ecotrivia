import styled from 'styled-components';
import { textStyle } from '@/theme';

/** A filter group in the list: name, what's chosen, arrow. */
export const GroupRow = styled.button`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  width: 100%;
  min-height: 52px;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg};
  border: 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  background: none;
  color: ${({ theme }) => theme.colors.text};
  text-align: left;
  cursor: pointer;

  span { ${textStyle('bodyLg')} flex: 1; min-width: 0; }
  small {
    ${textStyle('bodySm')}
    max-width: 45%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 600;
  }
  svg { flex-shrink: 0; }
  &:hover { background: ${({ theme }) => theme.colors.surfaceContainer}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: -2px; }
`;

/** Back arrow + the open group's name. */
export const SubHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  h3 { ${textStyle('titleMd')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
`;

export const Options = styled.ul`
  margin: 0;
  padding: ${({ theme }) => theme.space.xs} 0;
  list-style: none;

  label {
    ${textStyle('bodyLg')}
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    min-height: 48px;
    padding: 0 ${({ theme }) => theme.space.lg};
    color: ${({ theme }) => theme.colors.text};
    cursor: pointer;

    &:hover { background: ${({ theme }) => theme.colors.surfaceContainer}; }
  }
  label span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  label small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
  input { width: 18px; height: 18px; margin: 0; flex-shrink: 0; accent-color: ${({ theme }) => theme.colors.primary}; }
`;

export const PriceBox = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};

  label {
    ${textStyle('bodyLg')}
    display: grid;
    grid-template-columns: 64px minmax(0, 1fr);
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    color: ${({ theme }) => theme.colors.text};
  }
  div { position: relative; }
  div::before {
    content: '₹';
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: ${({ theme }) => theme.colors.textSecondary};
  }
  input { padding-left: 28px; }
  p { ${textStyle('bodySm')} margin: 0; color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Actions = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};

  > button:last-child {
    ${textStyle('labelLg')}
    justify-self: center;
    min-height: 36px;
    padding: 0 ${({ theme }) => theme.space.md};
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.textSecondary};
    text-decoration: underline;
    cursor: pointer;
  }
`;

export const Empty = styled.p`
  ${textStyle('bodyMd')}
  margin: 0;
  padding: ${({ theme }) => theme.space.lg};
  color: ${({ theme }) => theme.colors.textSecondary};
`;
