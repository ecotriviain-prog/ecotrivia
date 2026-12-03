import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Aside = styled.aside`
  display: grid;
  gap: ${({ theme }) => theme.space.xxs};
  align-content: start;
  position: sticky;
  top: calc(${({ theme }) => theme.layout.headerTotalHeight} + ${({ theme }) => theme.space.lg});

  ${media.md} {
    position: static;
    display: flex;
    gap: ${({ theme }) => theme.space.xs};
    overflow-x: auto;
    padding-bottom: ${({ theme }) => theme.space.xs};
  }
`;

export const Title = styled.h2`
  ${textStyle('labelSm')}
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-bottom: ${({ theme }) => theme.space.sm};

  ${media.md} { display: none; }
`;

export const Option = styled.button<{ $active: boolean; $level: number }>`
  ${textStyle('labelLg')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border: none;
  border-left: 3px solid ${({ theme, $active }) => ($active ? theme.colors.primary : 'transparent')};
  background: ${({ theme, $active }) => ($active ? theme.colors.primaryContainer : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.colors.onPrimaryContainer : theme.colors.textSecondary)};
  text-align: left;
  cursor: pointer;
  transition: background ${({ theme }) => theme.transition.fast};
  ${({ $level, theme }) => $level > 0 && `padding-left: calc(${theme.space.md} + ${$level * 22 + 8}px); font-weight: 400;`}

  &:hover { background: ${({ theme, $active }) => ($active ? theme.colors.primaryContainer : theme.colors.surfaceContainer)}; }

  ${media.md} {
    white-space: nowrap;
    border-left: none;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.outline)};
    ${({ $level, theme }) => $level > 0 && `padding-left: ${theme.space.md}; border-style: dashed;`}
  }
`;
