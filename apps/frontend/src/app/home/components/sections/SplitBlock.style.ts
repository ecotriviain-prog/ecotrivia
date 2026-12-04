import type { HomeSectionTone } from '@ecotrivia/shared-utility';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';
import { pillButton, toneColors } from './shared/SectionShell.style';

export const Panel = styled.div<{ $tone: HomeSectionTone; $reverse: boolean }>`
  display: grid;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme, $tone }) => ($tone === 'PLAIN' ? theme.colors.surfaceContainer : toneColors(theme, $tone).bg)};
  color: ${({ theme, $tone }) => toneColors(theme, $tone).fg};

  ${({ $reverse }) => $reverse && '& > :first-child { order: 2; }'}

  ${media.md} {
    grid-template-columns: 1fr;
    & > :first-child {
      order: 0;
    }
  }
`;

export const Media = styled.div`
  min-height: 100%;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    aspect-ratio: 4 / 3;
  }
`;

export const Copy = styled.div`
  display: grid;
  align-content: center;
  justify-items: center;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.xxl};
  text-align: center;

  small {
    ${textStyle('labelMd')}
    text-transform: uppercase;
    opacity: 0.85;
  }
  h2 {
    ${textStyle('displaySm')}
    font-weight: 600;
    margin: 0;
  }
  p {
    ${textStyle('bodyLg')}
    margin: 0;
    max-width: 52ch;
  }

  ${media.sm} {
    padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md};
  }
`;

export const SplitButton = styled.a`
  ${pillButton}
`;
