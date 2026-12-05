import type { HomeSection } from '@ecotrivia/shared-utility';
import { Media, Number, Step, Steps } from './StepsBlock.style';
import { Picture } from './shared/Picture';
import { SectionShell } from './shared/SectionShell';

/** STEPS: "How it works", numbered steps with an optional picture each. */
export function StepsBlock({ section }: { section: HomeSection }) {
  const items = section.items.filter((i) => i.title);
  if (!items.length) return null;
  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle}>
      <Steps $count={Math.min(items.length, 4)}>
        {items.map((i) => (
          <Step key={i.id}>
            {i.image ? <Media><Picture variants={i.image} alt="" sizes="120px" /></Media> : null}
            <Number aria-hidden />
            <h3>{i.title}</h3>
            {i.text && <p>{i.text}</p>}
          </Step>
        ))}
      </Steps>
    </SectionShell>
  );
}
