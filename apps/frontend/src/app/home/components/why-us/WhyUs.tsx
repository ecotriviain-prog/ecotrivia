import { Container, Heading, IconButton, PageSection, SectionHeading, Text } from '@/components';
import { WHY_US } from '../../utils/constants';
import { Grid, IconSlot, Item } from './WhyUs.style';

export function WhyUs() {
  return (
    <PageSection>
      <Container>
        <SectionHeading eyebrow="Why EcoTrivia" title="Grown with care" />
        <Grid>
          {WHY_US.map((item) => (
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
