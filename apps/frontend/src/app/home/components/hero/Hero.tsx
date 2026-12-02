import { useNavigate } from 'react-router-dom';
import { Button, Container, Eyebrow, Icon } from '@/components';
import { PATHS } from '@/router/paths';
import { HERO_COPY, HERO_STATS } from '../../utils/constants';
import { Actions, Arch, Block, Copy, Grid, Stats, Subtitle, Sun, Title, Visual, Wrapper } from './Hero.style';

export function Hero() {
  const navigate = useNavigate();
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
              <Button size="lg" variant="outlined" onClick={() => navigate(PATHS.category('seeds-bulbs'))}>
                Start from seed
              </Button>
            </Actions>
            <Stats>
              {HERO_STATS.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </Stats>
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
