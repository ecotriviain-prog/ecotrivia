import type { HomeSection } from '@ecotrivia/shared-utility';
import { Copy, Media, Panel, SplitButton } from './SplitBlock.style';
import { Picture } from './shared/Picture';
import { SectionShell } from './shared/SectionShell';
import { SmartLink } from './shared/SmartLink';

/** SPLIT: a photo beside a heading, a paragraph (and a small kicker) and a button. */
export function SplitBlock({ section }: { section: HomeSection }) {
  const item = section.items[0];
  if (!item?.image || !item.text) return null;
  const { buttonLabel, buttonUrl, imageSide } = section.config;
  return (
    <SectionShell tone="PLAIN">
      <Panel $tone={section.tone} $reverse={imageSide === 'RIGHT'}>
        <Media><Picture variants={item.image} alt={item.title ?? ''} sizes="(max-width: 900px) 100vw, 600px" /></Media>
        <Copy>
          {section.subtitle && <small>{section.subtitle}</small>}
          {section.title && <h2>{section.title}</h2>}
          {item.text.split(/\n{2,}/).map((p, k) => <p key={k}>{p}</p>)}
          {buttonLabel && buttonUrl && <SplitButton as={SmartLink} to={buttonUrl}>{buttonLabel}</SplitButton>}
        </Copy>
      </Panel>
    </SectionShell>
  );
}
