import type { HomeSectionTone } from '@ecotrivia/shared-utility';
import styled from 'styled-components';
import { textStyle } from '@/theme';
import { pillButton } from './shared/SectionShell.style';

export const Card = styled.article<{ $tone: HomeSectionTone }>`
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $tone }) => ($tone === 'BRAND' ? theme.colors.primary : theme.colors.surface)};
  color: ${({ theme, $tone }) => ($tone === 'BRAND' ? theme.colors.onPrimary : theme.colors.text)};
  box-shadow: ${({ theme }) => theme.shadow.sm};
`;

export const CardMedia = styled.div`
  aspect-ratio: 1;
  background: ${({ theme }) => theme.colors.surfaceContainer};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

export const CardBody = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.lg};
  text-align: center;
  flex: 1;
  align-content: start;
`;

export const CardTitle = styled.h3`
  ${textStyle('headlineSm')}
  font-weight: 600;
  margin: 0;
`;

export const CardText = styled.p`
  ${textStyle('bodyMd')}
  margin: 0;
  opacity: 0.9;
`;

export const CardButton = styled.a`
  ${pillButton}
  justify-self: center;
  margin-top: ${({ theme }) => theme.space.xs};
`;
