import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Wrapper = styled.label`
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  color: ${({ theme }) => theme.colors.textMuted};

  svg {
    position: absolute;
    left: ${({ theme }) => theme.space.md};
    pointer-events: none;
  }
`;

export const StyledInput = styled.input`
  ${textStyle('bodyMd')}
  width: 100%;
  min-height: 46px;
  padding: 0 ${({ theme }) => theme.space.md} 0 48px;
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border: 1px solid ${({ theme }) => theme.colors.outline};
  border-radius: ${({ theme }) => theme.radius.none};
  color: ${({ theme }) => theme.colors.text};
  transition: border-color ${({ theme }) => theme.transition.fast}, background ${({ theme }) => theme.transition.fast};

  &::placeholder { color: ${({ theme }) => theme.colors.textMuted}; }
  &::-webkit-search-cancel-button { cursor: pointer; }
  &:focus {
    outline: none;
    background: ${({ theme }) => theme.colors.surface};
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;
