import type { HomeSectionTone } from '@ecotrivia/shared-utility';
import styled, { css, DefaultTheme } from 'styled-components';
import { media, textStyle } from '@/theme';

/** Background and text colour of each band tone. */
export const toneColors = (theme: DefaultTheme, tone: HomeSectionTone) =>
  ({
    PLAIN: { bg: 'transparent', fg: theme.colors.text, soft: theme.colors.textSecondary },
    SOFT: { bg: theme.colors.surfaceContainer, fg: theme.colors.text, soft: theme.colors.textSecondary },
    BRAND: { bg: theme.colors.primaryStrong, fg: theme.colors.onPrimary, soft: theme.colors.textOnDark },
    ACCENT: { bg: theme.colors.tertiaryContainer, fg: theme.colors.onTertiaryContainer, soft: theme.colors.onTertiaryContainer },
  })[tone];

export const Band = styled.section<{ $tone: HomeSectionTone; $bleed: boolean }>`
  ${({ theme, $tone }) => {
    const c = toneColors(theme, $tone);
    return css`
      background: ${c.bg};
      color: ${c.fg};
      --section-fg: ${c.fg};
      --section-soft: ${c.soft};
      --section-bg: ${c.bg === 'transparent' ? theme.colors.background : c.bg};
    `;
  }}
  padding: ${({ theme, $bleed }) => ($bleed ? `${theme.space.lg} 0` : `${theme.space.xxl} 0`)};

  ${media.sm} {
    padding: ${({ theme, $bleed }) => ($bleed ? `${theme.space.md} 0` : `${theme.space.xl} 0`)};
  }

  /* Contents fade and rise in as the section scrolls into view (the band's colour stays put). */
  @media (prefers-reduced-motion: no-preference) {
    > * { transition: opacity 650ms ease, transform 650ms cubic-bezier(0.2, 0.7, 0.2, 1); }
    &[data-seen='false'] > * { opacity: 0; transform: translateY(28px); }
  }

  /* Two bands of the same colour in a row read as one: don't stack both paddings (96px of nothing). */
  ${(['PLAIN', 'SOFT', 'BRAND', 'ACCENT'] as const).map((t) => `&[data-tone='${t}'] + &[data-tone='${t}']`).join(', ')} {
    padding-top: ${({ theme }) => theme.space.md};
  }
`;

export const Head = styled.div`
  text-align: center;
  margin: 0 auto ${({ theme }) => theme.space.lg};
  max-width: 760px;
  display: grid;
  gap: ${({ theme }) => theme.space.xs};
  padding: 0 ${({ theme }) => theme.space.md};
`;

/** Serif heading with a short accent line under it, tying it to the green brand. */
export const Title = styled.h2`
  ${textStyle('displaySm')}
  font-weight: 600;
  margin: 0;
  color: var(--section-fg);

  &::after {
    content: '';
    display: block;
    width: 48px;
    height: 3px;
    margin: ${({ theme }) => theme.space.sm} auto 0;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.secondary};
  }
`;

export const Subtitle = styled.p`
  ${textStyle('bodyLg')}
  margin: 0;
  color: var(--section-soft);
`;

export const More = styled.div`
  text-align: center;
  margin-top: ${({ theme }) => theme.space.md};

  /* An outlined pill with an arrow that nudges on hover: easier to spot than a plain link. */
  a {
    ${textStyle('labelLg')}
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.space.xs};
    min-height: 44px;
    padding: 0 ${({ theme }) => theme.space.lg};
    border: 1.5px solid var(--section-fg);
    border-radius: ${({ theme }) => theme.radius.pill};
    color: var(--section-fg);
    text-decoration: none;
    transition: background ${({ theme }) => theme.transition.fast}, color ${({ theme }) => theme.transition.fast};

    svg { transition: transform ${({ theme }) => theme.transition.base}; }
    &:hover { background: var(--section-fg); color: var(--section-bg, ${({ theme }) => theme.colors.surface}); }
    &:hover svg { transform: translateX(3px); }
    &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 3px; }

    @media (prefers-reduced-motion: reduce) {
      transition: none;
      svg { transition: none; }
      &:hover svg { transform: none; }
    }
  }
`;

/** Pill button used across sections (dark on light bands, light on dark ones). */
export const pillButton = css`
  ${textStyle('labelLg')}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.xs};
  min-height: 44px;
  padding: 0 ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.primaryStrong};
  color: ${({ theme }) => theme.colors.onPrimary};
  text-decoration: none;
  transition: background ${({ theme }) => theme.transition.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.primaryHover};
  }
`;
