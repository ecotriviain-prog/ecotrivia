import styled, { css } from 'styled-components';
import { media, textStyle } from '@/theme';

/** Shared by the privacy policy and terms pages. */

/** Above the leaf corners (which sit fixed behind the page). */
export const Page = styled.div`
  position: relative;
  z-index: 1;
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg} 0 ${({ theme }) => theme.space.xxl};
  overflow-wrap: anywhere;

  p, li { ${textStyle('bodyMd')} color: ${({ theme }) => theme.colors.textSecondary}; margin: 0; }
  a { color: ${({ theme }) => theme.colors.primary}; text-decoration: underline; }
  strong { color: ${({ theme }) => theme.colors.text}; font-weight: 600; }
`;

/** The round icon beside each section title: filled green for the big sections, soft for the small cards. */
export const Badge = styled.span<{ $soft?: boolean }>`
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: ${({ theme }) => theme.radius.pill};
  ${({ theme, $soft }) => ($soft
    ? css`background: ${theme.colors.primaryContainer}; color: ${theme.colors.primaryStrong};`
    : css`background: ${theme.colors.primaryStrong}; color: ${theme.colors.onPrimary};`)}

  ${media.sm} { width: 44px; height: 44px; }
`;
