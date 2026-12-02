import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Card = styled.article`
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
  transition: transform ${({ theme }) => theme.transition.base}, box-shadow ${({ theme }) => theme.transition.base};

  &:hover {
    transform: translateY(-3px);
    box-shadow: ${({ theme }) => theme.shadow.md};
  }
`;

export const Media = styled(Link)`
  position: relative;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  margin: ${({ theme }) => theme.space.xs};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  color: ${({ theme }) => theme.colors.secondaryStrong};
  overflow: hidden;

  img { width: 100%; height: 100%; object-fit: cover; }
`;

export const BadgeSlot = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.space.sm};
  left: ${({ theme }) => theme.space.sm};
`;

export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs};
  flex: 1;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md};
`;

export const Name = styled(Link)`
  ${textStyle('titleMd')}
  color: ${({ theme }) => theme.colors.text};
  &:hover { color: ${({ theme }) => theme.colors.primary}; }
`;

export const Footer = styled.div`
  margin-top: auto;
  padding-top: ${({ theme }) => theme.space.sm};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.xs};
`;
