import { ReactNode } from 'react';
import { Eyebrow, Heading, Text } from '../typography';
import { Copy, Wrapper } from './SectionHeading.style';

interface Props {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  /** Right-aligned slot, e.g. a "View all" button. */
  action?: ReactNode;
  align?: 'left' | 'center';
  /** id for the heading, to label a section with aria-labelledby. */
  titleId?: string;
}

export function SectionHeading({ title, eyebrow, subtitle, action, align = 'left', titleId }: Props) {
  return (
    <Wrapper $align={align}>
      <Copy>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <Heading level={2} variant="headlineLg" id={titleId}>{title}</Heading>
        {subtitle && <Text variant="bodyLg" tone="secondary">{subtitle}</Text>}
      </Copy>
      {action}
    </Wrapper>
  );
}
