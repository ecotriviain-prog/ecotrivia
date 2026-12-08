import type { HomeSectionTone } from '@ecotrivia/shared-utility';
import { ReactNode, useId } from 'react';
import { useInView } from '@/hooks/useInView';
import { Container, Icon } from '@/components';
import { SmartLink } from './SmartLink';
import { Band, Head, More, Subtitle, Title } from './SectionShell.style';

interface Props {
  tone: HomeSectionTone;
  title?: string;
  subtitle?: string;
  /** "View all" style link under the section. */
  more?: { to: string; label: string };
  children: ReactNode;
  /** Full-bleed content (wide banners) skips the page-width container. */
  bleed?: boolean;
}

/** The band every home section sits in: background tone, centred heading, optional "View all". */
export function SectionShell({ tone, title, subtitle, more, children, bleed }: Props) {
  const id = useId();
  // Seen once it's 60px into the screen; from then on it stays shown.
  const [ref, seen] = useInView<HTMLElement>('-60px');
  const body = (
    <>
      {title && (
        <Head>
          <Title id={id}>{title}</Title>
          {subtitle && <Subtitle>{subtitle}</Subtitle>}
        </Head>
      )}
      {children}
      {more && (
        <More>
          <SmartLink to={more.to}>{more.label}<Icon name="arrowRight" size={16} /></SmartLink>
        </More>
      )}
    </>
  );
  return (
    <Band ref={ref} data-seen={seen} data-tone={tone} $tone={tone} $bleed={!!bleed} aria-labelledby={title ? id : undefined}>
      {bleed ? body : <Container>{body}</Container>}
    </Band>
  );
}
