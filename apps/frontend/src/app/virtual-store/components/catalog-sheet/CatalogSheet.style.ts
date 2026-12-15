import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

/** Frosted glass over the store: on the right on wide screens, a sheet from the bottom on phones. */
export const Sheet = styled.section`
  position: absolute;
  z-index: 3;
  top: 76px;
  right: ${({ theme }) => theme.space.md};
  bottom: ${({ theme }) => theme.space.md};
  width: min(480px, 44vw);
  display: grid;
  grid-template-rows: auto auto 1fr;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: rgba(250, 248, 242, 0.72);
  backdrop-filter: blur(18px) saturate(1.3);
  border: 1px solid rgba(255, 255, 255, 0.7);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  animation: vs-sheet-in 280ms cubic-bezier(0.2, 0.7, 0.2, 1) both;

  @keyframes vs-sheet-in { from { opacity: 0; transform: translateX(24px); } }
  @media (prefers-reduced-motion: reduce) { animation: none; }

  ${media.sm} {
    top: auto;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 74%;
    border-radius: ${({ theme }) => theme.radius.lg} ${({ theme }) => theme.radius.lg} 0 0;
    @keyframes vs-sheet-in { from { opacity: 0; transform: translateY(32px); } }
  }
  /* Sideways phone: a panel down the right, from under the top bar to the bottom */
  ${media.phoneLandscape} {
    top: 56px;
    right: max(${({ theme }) => theme.space.sm}, env(safe-area-inset-right));
    bottom: ${({ theme }) => theme.space.sm};
    width: min(420px, 50vw);
  }
`;

export const Head = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.sm};

  small { ${textStyle('labelMd')} display: block; color: ${({ theme }) => theme.colors.primary}; letter-spacing: 0.08em; text-transform: uppercase; }
  h2 { ${textStyle('headlineSm')} margin: 2px 0 0; color: ${({ theme }) => theme.colors.text}; }
  p { ${textStyle('bodySm')} margin: 2px 0 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  /* Sideways phone: little height to spare, so a slimmer heading */
  ${media.phoneLandscape} {
    padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
    h2 { ${textStyle('titleLg')} margin: 0; }
    p { margin: 0; }
  }
`;

export const Chips = styled.div`
  display: flex;
  gap: 6px;
  padding: 0 ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.sm};
  overflow-x: auto;
  ${media.phoneLandscape} { padding-bottom: ${({ theme }) => theme.space.xs}; }
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const Chip = styled.button<{ $on: boolean }>`
  ${textStyle('labelMd')}
  flex-shrink: 0;
  height: 32px;
  padding: 0 ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.radius.pill};
  border: 1px solid ${({ theme }) => theme.colors.outlineVariant};
  background: rgba(255, 255, 255, 0.7);
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  ${({ $on, theme }) => $on && css`
    background: ${theme.colors.primary};
    border-color: ${theme.colors.primary};
    color: ${theme.colors.onPrimary};
  `}
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Body = styled.div`
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md};
`;

export const Grid = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: ${({ theme }) => theme.space.sm};
  ${media.sm} { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  ${media.phoneLandscape} { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: ${({ theme }) => theme.space.xs}; }
`;

export const Tile = styled.button`
  width: 100%;
  display: grid;
  gap: 4px;
  padding: 6px;
  border: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  background: rgba(255, 255, 255, 0.85);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  text-align: left;
  cursor: pointer;
  transition: transform 140ms ease, box-shadow 140ms ease;

  > div { aspect-ratio: 1; border-radius: 8px; overflow: hidden; background: ${({ theme }) => theme.colors.surfaceContainer}; }
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
  span { ${textStyle('labelMd')} color: ${({ theme }) => theme.colors.text}; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  strong { ${textStyle('labelLg')} color: ${({ theme }) => theme.colors.primary}; }

  &:hover, &:focus-visible { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0, 0, 0, 0.14); outline: none; }
`;

export const Empty = styled.p`
  ${textStyle('bodyMd')}
  margin: ${({ theme }) => theme.space.lg} 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const More = styled.div`
  display: flex;
  justify-content: center;
  padding-top: ${({ theme }) => theme.space.md};
`;
