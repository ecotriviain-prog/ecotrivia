import { css } from 'styled-components';

export const fonts = {
  headline: "'Playfair Display', Georgia, 'Times New Roman', serif",
  body: "'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
  label: "'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
  /** Handwritten accent for short brand lines ("Greener Tomorrow, Together"); never for body text. */
  script: "'Caveat', 'Segoe Script', cursive",
} as const;

interface TextStyle {
  fontFamily: string;
  fontSize: string;
  lineHeight: string;
  fontWeight: number;
  letterSpacing?: string;
}

/** Type scale. Display and headline use Playfair Display; title, body and label use Plus Jakarta Sans. */
export const typeScale = {
  displayLg: { fontFamily: fonts.headline, fontSize: 'clamp(2.5rem, 5.5vw, 3.75rem)', lineHeight: '1.1', fontWeight: 500 },
  displayMd: { fontFamily: fonts.headline, fontSize: 'clamp(2.1rem, 4.5vw, 2.85rem)', lineHeight: '1.15', fontWeight: 500 },
  displaySm: { fontFamily: fonts.headline, fontSize: 'clamp(1.9rem, 3.5vw, 2.25rem)', lineHeight: '1.2', fontWeight: 500 },
  headlineLg: { fontFamily: fonts.headline, fontSize: '2rem', lineHeight: '2.5rem', fontWeight: 500 },
  headlineMd: { fontFamily: fonts.headline, fontSize: '1.75rem', lineHeight: '2.25rem', fontWeight: 500 },
  headlineSm: { fontFamily: fonts.headline, fontSize: '1.5rem', lineHeight: '2rem', fontWeight: 500 },
  titleLg: { fontFamily: fonts.body, fontSize: '1.25rem', lineHeight: '1.75rem', fontWeight: 600 },
  titleMd: { fontFamily: fonts.body, fontSize: '1rem', lineHeight: '1.5rem', fontWeight: 600, letterSpacing: '0.01em' },
  titleSm: { fontFamily: fonts.body, fontSize: '0.875rem', lineHeight: '1.25rem', fontWeight: 600, letterSpacing: '0.01em' },
  bodyLg: { fontFamily: fonts.body, fontSize: '1.0625rem', lineHeight: '1.75rem', fontWeight: 400 },
  bodyMd: { fontFamily: fonts.body, fontSize: '0.9375rem', lineHeight: '1.5rem', fontWeight: 400 },
  bodySm: { fontFamily: fonts.body, fontSize: '0.8125rem', lineHeight: '1.25rem', fontWeight: 400 },
  labelLg: { fontFamily: fonts.label, fontSize: '0.9375rem', lineHeight: '1.25rem', fontWeight: 500, letterSpacing: '0.01em' },
  labelMd: { fontFamily: fonts.label, fontSize: '0.8125rem', lineHeight: '1rem', fontWeight: 600, letterSpacing: '0.03em' },
  labelSm: { fontFamily: fonts.label, fontSize: '0.6875rem', lineHeight: '1rem', fontWeight: 600, letterSpacing: '0.06em' },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof typeScale;

/** Mixin: `${textStyle('titleMd')}` inside any styled block. */
export const textStyle = (variant: TypeVariant) => {
  const s: TextStyle = typeScale[variant];
  return css`
    font-family: ${s.fontFamily};
    font-size: ${s.fontSize};
    line-height: ${s.lineHeight};
    font-weight: ${s.fontWeight};
    letter-spacing: ${s.letterSpacing ?? 'normal'};
  `;
};
