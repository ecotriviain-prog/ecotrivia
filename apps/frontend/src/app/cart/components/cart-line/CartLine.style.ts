import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const Line = styled.li`
  display: grid;
  grid-template-columns: 96px 1fr auto auto;
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg} 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  ${media.sm} {
    grid-template-columns: 72px 1fr;
    gap: ${({ theme }) => theme.space.md};
  }
`;

export const Thumb = styled.div`
  width: 96px;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  color: ${({ theme }) => theme.colors.secondaryStrong};
  overflow: hidden;

  img { width: 100%; height: 100%; object-fit: cover; }
  ${media.sm} { width: 72px; }
`;

export const Details = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.xxs};
  justify-items: start;
`;

export const Name = styled(Link)`
  ${textStyle('titleMd')}
  &:hover { color: ${({ theme }) => theme.colors.primary}; }
`;

export const UnitPrice = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Option = styled.span`
  ${textStyle('labelMd')}
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Short = styled.span`
  ${textStyle('bodySm')}
  color: ${({ theme }) => theme.colors.error};
`;

export const LineTotal = styled.strong`
  ${textStyle('titleMd')}
  min-width: 90px;
  text-align: right;

  ${media.sm} { text-align: left; }
`;
