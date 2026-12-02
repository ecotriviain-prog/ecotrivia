import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Wrapper = styled.section`
  background: ${({ theme }) => theme.colors.surfaceContainer};
  padding: ${({ theme }) => theme.space.huge} 0;
  overflow: hidden;

  ${media.sm} { padding: ${({ theme }) => theme.space.xxl} 0; }
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  align-items: center;
  gap: ${({ theme }) => theme.space.xxl};

  ${media.md} { grid-template-columns: 1fr; }
`;

export const Copy = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  justify-items: start;
`;

export const Title = styled.h1`
  ${textStyle('displayLg')}
  color: ${({ theme }) => theme.colors.text};
`;

export const Subtitle = styled.p`
  ${textStyle('bodyLg')}
  color: ${({ theme }) => theme.colors.textSecondary};
  max-width: 520px;
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm};
`;

export const Stats = styled.dl`
  display: flex;
  gap: ${({ theme }) => theme.space.xl};
  margin: ${({ theme }) => theme.space.xs} 0 0;
  padding-top: ${({ theme }) => theme.space.lg};
  border-top: 1px solid ${({ theme }) => theme.colors.outline};

  div { display: grid; gap: 2px; }
  dt { ${textStyle('labelMd')} color: ${({ theme }) => theme.colors.textMuted}; order: 2; }
  dd { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.primary}; }
`;

/* Decorative composition built from the palette's key colours. */
export const Visual = styled.div`
  position: relative;
  aspect-ratio: 1;
  max-width: 460px;
  width: 100%;
  justify-self: center;

  ${media.md} { max-width: 340px; }
`;

export const Arch = styled.div`
  position: absolute;
  inset: 0 18% 0 0;
  border-radius: 999px 999px ${({ theme }) => theme.radius.lg} ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.palette.primary[80]};
  display: grid;
  place-items: center;
`;

export const Sun = styled.div`
  position: absolute;
  top: 6%;
  right: 0;
  width: 34%;
  aspect-ratio: 1;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.tertiary};
`;

export const Block = styled.div`
  position: absolute;
  bottom: 8%;
  right: 4%;
  width: 30%;
  aspect-ratio: 1;
  background: ${({ theme }) => theme.colors.secondary};
  border-radius: ${({ theme }) => theme.radius.lg};
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.colors.onSecondaryContainer};
`;
