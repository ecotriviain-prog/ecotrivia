import styled from 'styled-components';
import { textStyle } from '@/theme';

export const Backdrop = styled.div<{ $open: boolean }>`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.overlay};
  background: rgba(10, 20, 14, 0.45);
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  transition:
    opacity 200ms ease,
    visibility 0s linear ${({ $open }) => ($open ? '0s' : '200ms')};

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

/** Full height on phones, so results have room above the keyboard. */
export const Panel = styled.div<{ $open: boolean }>`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.background};
  transform: translateY(${({ $open }) => ($open ? '0' : '-24px')});
  transition: transform 220ms ease;
  outline: none;
  padding-top: env(safe-area-inset-top);

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const Field = styled.form`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm}
    ${({ theme }) => theme.space.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.outlineVariant};

  > :first-child { flex: 1; }
`;

export const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: ${({ theme }) => theme.space.md};
  padding-bottom: calc(${({ theme }) => theme.space.lg} + env(safe-area-inset-bottom));
`;

export const SectionTitle = styled.p`
  ${textStyle('labelMd')}
  margin-bottom: ${({ theme }) => theme.space.sm};
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs};
`;

export const Chip = styled.a`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.secondaryContainer};
  color: ${({ theme }) => theme.colors.onSecondaryContainer};

  &:active { background: ${({ theme }) => theme.colors.secondaryContainerHover}; }
`;

export const Hint = styled.p`
  ${textStyle('bodyMd')}
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Results = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;

  > li + li { border-top: 1px solid ${({ theme }) => theme.colors.outlineVariant}; }
`;

export const Result = styled.a`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.xs} 0;

  img, > div:first-child {
    flex-shrink: 0;
    width: 56px;
    height: 56px;
    object-fit: cover;
    border-radius: ${({ theme }) => theme.radius.sm};
  }

  &:active { background: ${({ theme }) => theme.colors.surfaceContainer}; }
`;

export const ResultMeta = styled.div`
  min-width: 0;
  display: grid;
  gap: 2px;

  strong {
    ${textStyle('titleSm')}
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  span {
    ${textStyle('bodySm')}
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

export const SeeAll = styled.a`
  ${textStyle('labelLg')}
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.xs};
  min-height: 48px;
  margin-top: ${({ theme }) => theme.space.md};
  border: 1px solid ${({ theme }) => theme.colors.outline};
  color: ${({ theme }) => theme.colors.primary};
`;
