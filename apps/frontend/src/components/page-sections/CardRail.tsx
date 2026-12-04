import type { HomeSection } from '@ecotrivia/shared-utility';
import { Rail } from '@/components';
import { Card, CardBody, CardButton, CardMedia, CardText, CardTitle } from './CardRail.style';
import { Picture } from './shared/Picture';
import { SectionShell } from './shared/SectionShell';
import { SmartLink } from './shared/SmartLink';

/** CARDS: photo cards with a heading, a few words and an optional button, sliding sideways. */
export function CardRail({ section }: { section: HomeSection }) {
  const items = section.items.filter((i) => i.image && i.title);
  if (!items.length) return null;
  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle}>
      <Rail label={section.title ?? 'Cards'} perView={{ lg: Math.min(items.length, 3.5), md: 3, sm: 2.2, xs: 1.25 }}>
        {items.map((i) => (
          <Card key={i.id} $tone={section.tone}>
            <CardMedia><Picture variants={i.image!} alt="" sizes="(max-width: 600px) 80vw, 360px" /></CardMedia>
            <CardBody>
              <CardTitle>{i.title}</CardTitle>
              {i.text && <CardText>{i.text}</CardText>}
              {i.linkUrl && <CardButton as={SmartLink} to={i.linkUrl}>{i.linkLabel ?? 'Learn more'}</CardButton>}
            </CardBody>
          </Card>
        ))}
      </Rail>
    </SectionShell>
  );
}
