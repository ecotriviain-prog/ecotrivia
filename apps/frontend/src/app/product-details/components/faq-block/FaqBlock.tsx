import type { ProductFaq, ProductPhoto } from '@ecotrivia/shared-utility';
import { Icon, ProductImage } from '@/components';
import { Block, List, Photo, Title } from './FaqBlock.style';

/** "FAQs": a photo beside the product's questions, each opening to its answer (the first starts open). */
export function FaqBlock({ faqs, photo }: { faqs: ProductFaq[]; photo?: ProductPhoto }) {
  if (!faqs.length) return null;
  return (
    <Block aria-labelledby="faq-title" $photo={!!photo}>
      {photo && <Photo><ProductImage photo={photo} sizes="(max-width: 900px) 100vw, 560px" /></Photo>}
      <div>
        <Title id="faq-title">FAQs</Title>
        <List>
          {faqs.map((f, i) => (
            <details key={i} open={i === 0}>
              <summary><h3>{f.question}</h3><Icon name="chevronDown" size={20} /></summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </List>
      </div>
    </Block>
  );
}
