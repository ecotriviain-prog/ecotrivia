import { ElementType, ReactNode } from 'react';
import { TypeVariant } from '@/theme';
import { StyledEyebrow, StyledText, TextTone } from './Typography.style';

interface TextProps {
  children: ReactNode;
  variant?: TypeVariant;
  tone?: TextTone;
  align?: 'left' | 'center' | 'right';
  as?: ElementType;
  className?: string;
  id?: string;
}

/** Body / label / title text. Defaults to `bodyMd` in a <p>. */
export function Text({ variant = 'bodyMd', tone = 'default', align, as, ...rest }: TextProps) {
  return <StyledText as={as} $variant={variant} $tone={tone} $align={align} {...rest} />;
}

type HeadingLevel = 1 | 2 | 3 | 4;
const DEFAULT_VARIANT: Record<HeadingLevel, TypeVariant> = {
  1: 'displaySm',
  2: 'headlineLg',
  3: 'headlineSm',
  4: 'titleLg',
};

interface HeadingProps extends Omit<TextProps, 'as'> {
  level?: HeadingLevel;
}

/** Playfair Display headings. `level` sets the tag; `variant` can override the size. */
export function Heading({ level = 2, variant, tone = 'default', align, ...rest }: HeadingProps) {
  return (
    <StyledText
      as={`h${level}`}
      $variant={variant ?? DEFAULT_VARIANT[level]}
      $tone={tone}
      $align={align}
      {...rest}
    />
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <StyledEyebrow className={className}>{children}</StyledEyebrow>;
}
