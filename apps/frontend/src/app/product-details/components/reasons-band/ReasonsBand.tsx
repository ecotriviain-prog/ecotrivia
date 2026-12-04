import type { ProductPhoto } from '@ecotrivia/shared-utility';
import { Container, Icon, ProductImage } from '@/components';
import { Band, Inner, List, Photo, Title } from './ReasonsBand.style';

interface Props {
  reasons: string[];
  /** "plant": the heading reads "5 reasons to buy this plant". */
  noun: string;
  photo?: ProductPhoto;
}

/** Dark green band: a photo beside the product's reasons to buy, ticked. */
export function ReasonsBand({ reasons, noun, photo }: Props) {
  if (!reasons.length) return null;
  const many = reasons.length > 1;
  return (
    <Band aria-labelledby="reasons-title">
      <Container>
        <Inner $photo={!!photo}>
          {photo && <Photo><ProductImage photo={photo} sizes="(max-width: 900px) 100vw, 600px" /></Photo>}
          <div>
            <Title id="reasons-title">
              {many ? <>{reasons.length} reasons to <em>buy this {noun}.</em></> : <>Why you’ll <em>love this {noun}.</em></>}
            </Title>
            <List>
              {reasons.map((r, i) => <li key={i}><Icon name="check" size={20} />{r}</li>)}
            </List>
          </div>
        </Inner>
      </Container>
    </Band>
  );
}
