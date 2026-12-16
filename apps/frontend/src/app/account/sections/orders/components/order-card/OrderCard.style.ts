import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

export const Card = styled.article`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.sm};

  ${media.sm} { gap: ${({ theme }) => theme.space.md}; padding: ${({ theme }) => theme.space.md}; }
`;

/** Photo | number, date, items | total | status. On phones the total and status drop under the text. */
export const Head = styled.div`
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) auto auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};

  ${media.sm} {
    grid-template-columns: 60px minmax(0, 1fr);
    gap: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
    > :nth-child(3) { grid-column: 1 / 2; }
    > :nth-child(4) { justify-self: end; }
  }
`;

export const Photo = styled.div`
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surfaceContainer};
  color: ${({ theme }) => theme.colors.primary};

  img { width: 100%; height: 100%; object-fit: cover; }
  span {
    ${textStyle('labelSm')}
    position: absolute;
    right: 6px;
    bottom: 6px;
    padding: 2px 7px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.primaryStrong};
    color: ${({ theme }) => theme.colors.onPrimary};
    font-weight: 700;
  }
`;

export const Summary = styled.div`
  display: grid;
  gap: 4px;
  min-width: 0;
`;

export const Title = styled.h3`
  ${textStyle('titleMd')}
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  ${media.sm} { ${textStyle('titleSm')} font-weight: 700; }
`;

export const Facts = styled.p`
  ${textStyle('bodyMd')}
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  span + span::before {
    content: '';
    display: inline-block;
    width: 4px;
    height: 4px;
    margin: 0 10px 3px -8px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.outlineStrong};
  }
  ${media.sm} {
    ${textStyle('bodySm')}
    gap: 0 8px;
    span + span::before { margin: 0 6px 3px -2px; }
  }
`;

export const Note = styled.p`
  ${textStyle('bodySm')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Total = styled.div`
  display: grid;
  justify-items: end;
  span { ${textStyle('labelMd')} color: ${({ theme }) => theme.colors.textMuted}; }
  strong { ${textStyle('titleLg')} color: ${({ theme }) => theme.colors.text}; font-weight: 700; }

  ${media.sm} {
    justify-items: start;
    strong { ${textStyle('titleMd')} font-weight: 700; }
  }
`;

const TONES = {
  error: css`background: ${({ theme }) => theme.colors.errorContainer}; color: ${({ theme }) => theme.colors.error};`,
  warning: css`background: ${({ theme }) => theme.colors.tertiaryContainer}; color: ${({ theme }) => theme.colors.onTertiaryContainer};`,
  info: css`background: ${({ theme }) => theme.colors.surfaceContainer}; color: ${({ theme }) => theme.colors.textSecondary};`,
};

/** A one-line message across the card (cancelled, waiting for payment, on its way, review links). */
export const Notice = styled.div<{ $tone: keyof typeof TONES }>`
  ${textStyle('bodyMd')}
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radius.md};
  ${({ $tone }) => TONES[$tone]}

  svg { flex-shrink: 0; margin-top: 3px; }
  a { color: ${({ theme }) => theme.colors.primaryStrong}; font-weight: 600; }
  ${media.sm} { ${textStyle('bodySm')} svg { margin-top: 2px; } }
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.sm};
  padding-top: ${({ theme }) => theme.space.md};
  border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  ${media.sm} {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    padding-top: ${({ theme }) => theme.space.sm};
  }
`;
