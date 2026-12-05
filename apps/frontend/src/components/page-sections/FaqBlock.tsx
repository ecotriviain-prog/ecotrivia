import type { HomeSection } from '@ecotrivia/shared-utility';
import { Icon } from '@/components';
import { Item, List } from './FaqBlock.style';
import { SectionShell } from './shared/SectionShell';

/** FAQ: questions that open to show their answer. */
export function FaqBlock({ section }: { section: HomeSection }) {
  const items = section.items.filter((i) => i.title && i.text);
  if (!items.length) return null;
  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle}>
      <List>
        {items.map((i) => (
          <Item key={i.id}>
            <summary>
              {i.title}
              <Icon name="chevronDown" size={20} />
            </summary>
            <p>{i.text}</p>
          </Item>
        ))}
      </List>
    </SectionShell>
  );
}
