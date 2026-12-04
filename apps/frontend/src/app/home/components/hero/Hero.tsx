import { useNavigate } from 'react-router-dom';
import { Button, Container, Eyebrow, Icon } from '@/components';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { PATHS } from '@/router/paths';
import { HERO_COPY } from '../../utils/constants';
import { Actions, Arch, Block, Copy, Grid, Stats, Subtitle, Sun, Title, Visual, Wrapper } from './Hero.style';

export function Hero() {
  const navigate = useNavigate();
  const plan = useStoreSettings()?.estimate;
  // Only real, admin-set promises: the dispatch time while delivery estimates are on in store settings.
  const stats = plan ? [{ value: plan.dispatchDays === 0 ? 'Same day' : `${plan.dispatchDays} day${plan.dispatchDays === 1 ? '' : 's'}`, label: 'Dispatch' }] : [];
  return (
    <Wrapper>
      <Container>
        <Grid>
          <Copy>
            <Eyebrow>{HERO_COPY.eyebrow}</Eyebrow>
            <Title>{HERO_COPY.title}</Title>
            <Subtitle>{HERO_COPY.subtitle}</Subtitle>
            <Actions>
              <Button size="lg" endIcon="arrowRight" onClick={() => navigate(PATHS.shop)}>Shop now</Button>
              <Button size="lg" variant="outlined" onClick={() => navigate(PATHS.category('seeds'))}>
                Start from seed
              </Button>
            </Actions>
            {stats.length > 0 && (
              <Stats>
                {stats.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </Stats>
            )}
          </Copy>
          <Visual aria-hidden>
            <Sun />
            <Arch><Icon name="sprout" size={140} strokeWidth={1} /></Arch>
            <Block><Icon name="leaf" size={48} strokeWidth={1.4} /></Block>
          </Visual>
        </Grid>
      </Container>
    </Wrapper>
  );
}
