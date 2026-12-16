import styled, { css, keyframes } from 'styled-components';

const pop = keyframes`
  0% { transform: scale(1); }
  40% { transform: scale(1.28); }
  100% { transform: scale(1); }
`;

export const Heart = styled.button<{ $look: 'card' | 'page'; $saved: boolean }>`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 50%;
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast}, color ${({ theme }) => theme.transition.fast},
    border-color ${({ theme }) => theme.transition.fast};

  color: ${({ theme, $saved }) => ($saved ? theme.colors.error : theme.colors.text)};
  svg { ${({ $saved }) => $saved && css`animation: ${pop} 320ms ease;`} }

  &:focus-visible { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  @media (prefers-reduced-motion: reduce) { svg { animation: none; } }

  ${({ theme, $look }) =>
    $look === 'card'
      ? css`
          width: 36px;
          height: 36px;
          border: none;
          background: rgba(255, 255, 255, 0.92);
          box-shadow: 0 2px 8px rgba(24, 29, 25, 0.16);
          &:hover { background: ${theme.colors.surface}; color: ${theme.colors.error}; }
        `
      : css`
          width: 52px;
          height: 52px;
          border: 1.5px solid ${theme.colors.outline};
          background: ${theme.colors.surface};
          &:hover { border-color: ${theme.colors.error}; color: ${theme.colors.error}; }
        `}
`;
