import { Container, Heading, IconButton, PageSection, SectionHeading, Text } from '@/components';
import { formatPrice } from '@ecotrivia/shared-utility';
import { dispatchText, useStoreSettings } from '@/hooks/useStoreSettings';
import { WHY_US, WhyUsItem } from '../../utils/constants';
import { Grid, IconSlot, Item } from './WhyUs.style';

export function WhyUs() {
  const s = useStoreSettings();
  const freeOver = s?.delivery.freeOver;
  const items: WhyUsItem[] = [];
  if (s?.estimate || freeOver !== undefined) {
    const parts = [
      s?.estimate && `Packed and dispatched within ${dispatchText(s.estimate.dispatchDays)}`,
      freeOver !== undefined && `free delivery on orders over ${formatPrice(freeOver)}`,
    ].filter(Boolean) as string[];
    const text = parts.join(', with ');
    items.push({ icon: 'truck', tone: 'primary', title: s?.estimate ? 'Quick dispatch' : 'Free delivery', text: `${text[0].toUpperCase()}${text.slice(1)}.` });
  }
  items.push(WHY_US[0]);
  if (s?.returnsDays) items.push({ icon: 'returns', tone: 'tertiaryDeep', title: 'Easy returns', text: `Returns accepted within ${s.returnsDays} days of delivery.` });
  if (s?.guaranteeDays) items.push({ icon: 'shield', tone: 'secondary', title: 'Healthy plant guarantee', text: `Plant arrived damaged? Tell us within ${s.guaranteeDays} days of delivery and we’ll replace it free.` });
  items.push(...WHY_US.slice(1));

  return (
    <PageSection>
      <Container>
        <SectionHeading eyebrow="Why EcoTrivia" title="Grown with care" />
        <Grid $cols={items.length === 4 ? 4 : 3}>
          {items.map((item) => (
            <Item key={item.title}>
              <IconSlot aria-hidden>
                <IconButton icon={item.icon} variant={item.tone} size="lg" aria-label={item.title} tabIndex={-1} />
              </IconSlot>
              <Heading level={3} variant="titleLg">{item.title}</Heading>
              <Text tone="secondary">{item.text}</Text>
            </Item>
          ))}
        </Grid>
      </Container>
    </PageSection>
  );
}
