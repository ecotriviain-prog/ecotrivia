import type { HomeSection } from '@ecotrivia/shared-utility';
import { Container } from '@/components';
import { BannerLink, Tiles, Wide } from './BannerRow.style';
import { Picture } from './shared/Picture';
import { SectionShell } from './shared/SectionShell';
import { SmartLink } from './shared/SmartLink';

/** BANNERS: one full-width banner (with a phone image) or 2–3 tiles side by side. */
export function BannerRow({ section }: { section: HomeSection }) {
  const items = section.items.filter((i) => i.image);
  if (!items.length) return null;
  const wide = section.config.layout === 'WIDE';

  const pictures = items.map((i) => {
    const pic = (
      <Picture
        variants={i.image!}
        mobile={wide ? i.mobileImage : undefined}
        alt={i.title ?? ''}
        sizes={wide ? '100vw' : `(max-width: 600px) 100vw, ${Math.round(100 / items.length)}vw`}
      />
    );
    return i.linkUrl ? (
      <BannerLink key={i.id} as={SmartLink} to={i.linkUrl}>{pic}</BannerLink>
    ) : (
      <BannerLink key={i.id} as="div">{pic}</BannerLink>
    );
  });

  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle} bleed={wide && !section.title}>
      {wide ? (
        section.title ? <Container><Wide>{pictures}</Wide></Container> : <Wide $bleed>{pictures}</Wide>
      ) : (
        <Tiles $count={items.length}>{pictures}</Tiles>
      )}
    </SectionShell>
  );
}
