import { Container } from '@/components';
import { Skeleton } from '@/components/skeleton';
import { Layout } from '../../CheckoutPage.style';
import { Fields, Group, Item, Pair, Panel } from './CheckoutSkeleton.style';

const field = <Skeleton $height="48px" />;

/** Checkout's shape (contact and delivery fields left, the summary panel right) while the cart loads. */
export function CheckoutSkeleton() {
  return (
    <Container role="status" aria-label="Loading checkout">
      <Layout aria-hidden>
        <Fields>
          <Group><Skeleton $width="120px" $height="26px" />{field}</Group>
          <Group>
            <Skeleton $width="120px" $height="26px" />
            {field}
            <Pair>{field}{field}</Pair>
            {field}
            <Pair>{field}{field}</Pair>
          </Group>
          <Group><Skeleton $width="120px" $height="26px" /><Skeleton $height="64px" /><Skeleton $height="64px" /></Group>
        </Fields>
        <Panel as="div">
          {[0, 1].map((i) => <Item key={i}><Skeleton /><Skeleton $width="80%" /><Skeleton /></Item>)}
          <Skeleton $height="44px" />
          <Group><Skeleton $width="60%" /><Skeleton $width="45%" /><Skeleton $width="70%" $height="22px" /></Group>
        </Panel>
      </Layout>
    </Container>
  );
}
