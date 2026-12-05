import styled from 'styled-components';
import { textStyle } from '@/theme';

export const List = styled.div`
  max-width: 820px;
  margin: 0 auto;
  border-top: 1px solid ${({ theme }) => theme.colors.outline};
`;

export const Item = styled.details`
  border-bottom: 1px solid ${({ theme }) => theme.colors.outline};

  summary {
    ${textStyle('titleMd')}
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({ theme }) => theme.space.md};
    min-height: 56px;
    padding: ${({ theme }) => theme.space.sm} 0;
    color: var(--section-fg);
    cursor: pointer;
    list-style: none;
    overflow-wrap: anywhere;

    &::-webkit-details-marker { display: none; }
    svg { flex-shrink: 0; transition: transform ${({ theme }) => theme.transition.fast}; }
  }
  &[open] summary svg { transform: rotate(180deg); }

  p {
    ${textStyle('bodyMd')}
    margin: 0 0 ${({ theme }) => theme.space.md};
    color: var(--section-soft);
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
`;
