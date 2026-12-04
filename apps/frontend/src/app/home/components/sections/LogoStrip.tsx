import type { HomeSection } from '@ecotrivia/shared-utility';
import { Belt, Logo, Viewport } from './LogoStrip.style';
import { Picture } from './shared/Picture';
import { SectionShell } from './shared/SectionShell';
import { SmartLink } from './shared/SmartLink';

/** LOGOS: a slowly scrolling row of logos (still for people who prefer reduced motion). */
export function LogoStrip({ section }: { section: HomeSection }) {
  const logos = section.items.filter((i) => i.image);
  if (!logos.length) return null;
  const row = (copy: number) =>
    logos.map((l) => {
      const img = <Picture variants={l.image!} alt={copy ? '' : (l.title ?? '')} sizes="200px" />;
      return (
        <Logo key={`${copy}-${l.id}`} aria-hidden={copy ? true : undefined}>
          {l.linkUrl ? <SmartLink to={l.linkUrl} tabIndex={copy ? -1 : undefined}>{img}</SmartLink> : img}
        </Logo>
      );
    });
  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle}>
      <Viewport>
        <Belt $count={logos.length}>
          {row(0)}
          {row(1)}
        </Belt>
      </Viewport>
    </SectionShell>
  );
}
