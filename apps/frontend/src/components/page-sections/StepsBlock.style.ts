import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Steps = styled.ol<{ $count: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $count }) => $count}, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.lg};
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: step;

  ${media.md} { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  ${media.sm} { grid-template-columns: minmax(0, 1fr); gap: ${({ theme }) => theme.space.md}; }
`;

export const Step = styled.li`
  counter-increment: step;
  display: grid;
  align-content: start;
  justify-items: center;
  gap: ${({ theme }) => theme.space.xs};
  text-align: center;
  min-width: 0;

  h3 { ${textStyle('titleLg')} margin: 0; color: var(--section-fg); overflow-wrap: anywhere; }
  p { ${textStyle('bodyMd')} margin: 0; color: var(--section-soft); overflow-wrap: anywhere; }
`;

export const Media = styled.div`
  width: 120px;
  aspect-ratio: 1;
  border-radius: ${({ theme }) => theme.radius.pill};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.surface};

  img { width: 100%; height: 100%; object-fit: cover; display: block; }
`;

/** The step's number, from the list counter. */
export const Number = styled.span`
  ${textStyle('titleMd')}
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.primaryStrong};
  color: ${({ theme }) => theme.colors.onPrimary};

  &::before { content: counter(step); }
`;
