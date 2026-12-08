import styled from 'styled-components';
import { media, textStyle } from '@/theme';

/** "Indoor Plants: coming soon" card after tapping a signpost board. */
export const SectionCard = styled.aside`
  position: absolute;
  z-index: 4;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: min(380px, calc(100% - 32px));
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.35);
  text-align: center;

  h2 { ${textStyle('headlineSm')} margin: 0; color: ${({ theme }) => theme.colors.text}; }
  p { ${textStyle('bodyMd')} margin: 0; color: ${({ theme }) => theme.colors.textSecondary}; }
  ${media.sm} { padding: ${({ theme }) => theme.space.md}; }
`;

export const Percent = styled.p`
  ${textStyle('labelLg')}
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
`;

/** "See Indoor Plants": appears at the bottom when you stand at a table. */
export const SeeButton = styled.button`
  ${textStyle('labelLg')}
  position: absolute;
  left: 50%;
  bottom: max(28px, env(safe-area-inset-bottom));
  z-index: 3;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  height: 52px;
  padding: 0 ${({ theme }) => theme.space.lg};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  white-space: nowrap;
  cursor: pointer;
  animation: vs-see-in 220ms cubic-bezier(0.2, 0.7, 0.2, 1) both;

  @keyframes vs-see-in { from { opacity: 0; transform: translate(-50%, 12px); } }
  @media (prefers-reduced-motion: reduce) { animation: none; }
  &:hover { background: ${({ theme }) => theme.colors.primaryStrong}; }
  &:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
  /* Phones: clear of the joystick on the left */
  ${media.sm} { left: auto; right: ${({ theme }) => theme.space.md}; transform: none; @keyframes vs-see-in { from { opacity: 0; transform: translateY(12px); } } }
`;
