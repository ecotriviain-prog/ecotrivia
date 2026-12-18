import { useNavigate } from 'react-router-dom';
import { Button, Container, Heading, Text } from '@/components';
import { PATHS } from '@/router/paths';
import { Code, Wrapper } from './NotFoundPage.style';
import { NOT_FOUND_META } from '@ecotrivia/shared-utility';
import { usePageMeta } from '@/hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta(NOT_FOUND_META);
  const navigate = useNavigate();
  return (
    <Container>
      <Wrapper>
        <Code aria-hidden>404</Code>
        <Heading level={1} variant="headlineLg">This patch is empty</Heading>
        <Text tone="secondary">The page you’re looking for doesn’t exist or has moved.</Text>
        <Button endIcon="arrowRight" onClick={() => navigate(PATHS.home)}>Back to the garden</Button>
      </Wrapper>
    </Container>
  );
}
