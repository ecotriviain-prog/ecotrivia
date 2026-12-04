import type { HomeSectionTone } from '@ecotrivia/shared-utility';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';
import { pillButton, toneColors } from './shared/SectionShell.style';

export const Box = styled.div<{ $tone: HomeSectionTone }>`
  margin: ${({ theme }) => theme.space.xxl} 0;
  padding: ${({ theme }) => theme.space.xxl} ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme, $tone }) => ($tone === 'PLAIN' ? theme.colors.surfaceContainer : toneColors(theme, $tone).bg)};
  color: ${({ theme, $tone }) => toneColors(theme, $tone).fg};
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space.md};
  text-align: center;

  h2 {
    ${textStyle('displayMd')}
    font-weight: 600;
    margin: 0;
    max-width: 22ch;
  }
  p {
    ${textStyle('bodyLg')}
    margin: 0;
    max-width: 52ch;
  }

  ${media.sm} {
    margin: ${({ theme }) => theme.space.xl} 0;
    padding: ${({ theme }) => theme.space.xl} ${({ theme }) => theme.space.md};
  }
`;

/** Light button on the green band, the usual dark one on light backgrounds. */
export const HelpButton = styled.a<{ $onDark: boolean }>`
  ${pillButton}
  min-width: 200px;
  ${({ theme, $onDark }) => $onDark && `
    background: ${theme.colors.surface};
    color: ${theme.colors.primaryStrong};
    &:hover { background: ${theme.colors.primaryContainer}; }
  `}
`;
