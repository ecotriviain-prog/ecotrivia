import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Bar = styled.button`
  display: none;

  ${media.sm} {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.xs};
    height: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.text};
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;

    > svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
    &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  }
`;

export const Text = styled.span`
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

export const Head = styled.span`
  ${textStyle('labelMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
  letter-spacing: 0.01em;

  strong { ${textStyle('titleSm')} color: ${({ theme }) => theme.colors.primary}; }
`;

export const Place = styled.span<{ $empty: boolean }>`
  ${textStyle('titleSm')}
  display: flex;
  align-items: center;
  min-width: 0;
  color: ${({ theme, $empty }) => ($empty ? theme.colors.primary : theme.colors.text)};

  gap: 4px;

  span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  b { flex-shrink: 0; font-weight: inherit; }
  svg { flex-shrink: 0; }
`;
