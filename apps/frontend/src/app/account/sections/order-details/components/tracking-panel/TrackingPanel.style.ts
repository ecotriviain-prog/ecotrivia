import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Panel = styled.section`
  display: grid;
  grid-template-columns: auto 170px minmax(0, 1fr);
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: linear-gradient(100deg, ${({ theme }) => theme.colors.surfaceContainer} 0%, ${({ theme }) => theme.colors.primaryContainer} 100%);

  > img { width: 64px; height: auto; transform: rotate(-18deg); filter: drop-shadow(0 6px 8px rgba(24, 29, 25, 0.15)); }

  ${media.md} {
    grid-template-columns: auto minmax(0, 1fr);
    > :last-child { grid-column: 1 / -1; }
  }
  ${media.sm} {
    gap: ${({ theme }) => theme.space.md};
    padding: ${({ theme }) => theme.space.md};
    > img { width: 46px; }
  }
`;

export const Intro = styled.div`
  h3 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.primaryStrong}; }
  p { ${textStyle('bodyMd')} margin: 2px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Cancelled = styled.p`
  ${textStyle('bodyLg')}
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 0;
  padding: 12px 16px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.errorContainer};
  color: ${({ theme }) => theme.colors.error};
  svg { flex-shrink: 0; margin-top: 3px; }
`;
