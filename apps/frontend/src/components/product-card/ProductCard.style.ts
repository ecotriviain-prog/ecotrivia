import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { media, textStyle } from '@/theme';

export const MainPhoto = styled.span`
  position: absolute;
  inset: 0;
`;

/** Second photo, faded in on hover (devices with a mouse only). */
export const HoverPhoto = styled.span`
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity ${({ theme }) => theme.transition.base};
`;

export const Card = styled.article<{ $soldOut: boolean }>`
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
  transition: transform ${({ theme }) => theme.transition.base}, box-shadow ${({ theme }) => theme.transition.base};

  ${MainPhoto} img, ${HoverPhoto} img { filter: ${({ $soldOut }) => ($soldOut ? 'grayscale(0.5) opacity(0.75)' : 'none')}; }

  @media (hover: hover) {
    &:hover {
      transform: translateY(-3px);
      box-shadow: ${({ theme }) => theme.shadow.md};
    }
    &:hover ${HoverPhoto} { opacity: 1; }
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover { transform: none; }
    ${HoverPhoto} { transition: none; }
  }
`;

export const Media = styled(Link)`
  position: relative;
  display: block;
  aspect-ratio: 1;
  margin: ${({ theme }) => theme.space.xs};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  overflow: hidden;

  img { display: block; width: 100%; height: 100%; object-fit: cover; }
`;

export const BadgeSlot = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.space.sm};
  left: ${({ theme }) => theme.space.sm};
  right: ${({ theme }) => theme.space.sm};
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  pointer-events: none;

  ${media.sm} { top: ${({ theme }) => theme.space.xs}; left: ${({ theme }) => theme.space.xs}; }
`;

export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md};

  ${media.sm} { padding: ${({ theme }) => theme.space.xxs} ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.sm}; }
`;

export const Category = styled.span`
  ${textStyle('labelSm')}
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Name = styled(Link)`
  ${textStyle('titleMd')}
  color: ${({ theme }) => theme.colors.text};
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  &:hover { color: ${({ theme }) => theme.colors.primary}; }
  ${media.sm} { ${textStyle('titleSm')} }
`;

export const Footer = styled.div`
  margin-top: auto;
  padding-top: ${({ theme }) => theme.space.sm};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.xs};

  > div:first-child { min-width: 0; }
`;

export const Problem = styled.p`
  ${textStyle('bodySm')}
  margin-top: ${({ theme }) => theme.space.xxs};
  color: ${({ theme }) => theme.colors.error};
`;
