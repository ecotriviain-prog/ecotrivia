import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Items = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  margin: 0 0 ${({ theme }) => theme.space.md};
  padding: 0;
  list-style: none;
`;

export const Item = styled.li<{ $noQuantity?: boolean }>`
  display: grid;
  grid-template-columns: ${({ $noQuantity }) => ($noQuantity ? '52px minmax(0, 1fr) 240px auto' : '52px minmax(0, 1fr) 200px 80px auto')};
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  border-radius: ${({ theme }) => theme.radius.md};

  [aria-invalid='true'] { border-color: ${({ theme }) => theme.colors.error}; }
`;

export const Thumb = styled.div`
  width: 52px;
  height: 52px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surfaceContainer};

  img { width: 100%; height: 100%; object-fit: cover; display: block; }
`;

export const Name = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.text}; overflow-wrap: anywhere; }
  small { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.warning}; }
`;

export const Tools = styled.div`
  display: flex;
  gap: 2px;
`;

export const Finder = styled.div`
  position: relative;
  max-width: 480px;
`;

export const Results = styled.ul`
  position: absolute;
  z-index: 10;
  left: 0;
  right: 0;
  top: calc(100% + 4px);
  max-height: 320px;
  overflow-y: auto;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.outline};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);

  li > button {
    ${textStyle('bodyMd')}
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr) auto;
    align-items: center;
    gap: ${({ theme }) => theme.space.sm};
    width: 100%;
    padding: 6px 8px;
    border: none;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: none;
    color: ${({ theme }) => theme.colors.text};
    text-align: left;
    cursor: pointer;
    &:hover, &:focus-visible { background: ${({ theme }) => theme.colors.surfaceContainer}; }
    &:disabled { opacity: 0.5; cursor: default; }
  }
  li > p { ${textStyle('bodySm')} margin: 8px; color: ${({ theme }) => theme.colors.textMuted}; }
  img { width: 40px; height: 40px; border-radius: 4px; object-fit: cover; display: block; }
  span:last-child { ${textStyle('bodySm')} color: ${({ theme }) => theme.colors.textMuted}; }
`;

export const Worth = styled.p`
  ${textStyle('bodyMd')}
  margin: ${({ theme }) => theme.space.sm} 0 0;
  color: ${({ theme }) => theme.colors.textSecondary};

  strong { color: ${({ theme }) => theme.colors.text}; }
`;
