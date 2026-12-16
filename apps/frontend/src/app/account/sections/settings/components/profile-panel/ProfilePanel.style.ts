import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Cards = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  align-items: start;
  gap: ${({ theme }) => theme.space.md};
  ${media.lg} { grid-template-columns: minmax(0, 1fr); }
`;

export const PhotoRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};

  > div { display: flex; flex-wrap: wrap; align-items: center; gap: ${({ theme }) => theme.space.xs}; min-width: 0; }
`;

export const Avatar = styled.span`
  ${textStyle('headlineLg')}
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  overflow: hidden;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.primaryStrong};
  color: ${({ theme }) => theme.colors.onPrimary};
  img { width: 100%; height: 100%; object-fit: cover; }
  ${media.sm} { width: 64px; height: 64px; ${textStyle('headlineSm')} }
`;

export const Hint = styled.span`
  ${textStyle('bodySm')}
  flex-basis: 100%;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Foot = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.sm};
  margin-top: ${({ theme }) => theme.space.md};

  > p { flex: 1 1 240px; margin: 0; }
  > button { min-width: 180px; }
  ${media.sm} { > button { flex: 1 1 100%; } }
`;

export const Done = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.colors.primaryStrong};
  font-weight: 600;
`;
