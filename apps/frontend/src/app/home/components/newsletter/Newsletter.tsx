import { FormEvent, useState } from 'react';
import { Button, Container, Icon, PageSection } from '@/components';
import { Box, EmailInput, Form, Subtitle, Thanks, Title } from './Newsletter.style';

export function Newsletter() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // TODO: POST to a /newsletter endpoint once it exists.
    setSubmitted(true);
  };

  return (
    <PageSection>
      <Container>
        <Box>
          <div>
            <Title>Grow with us</Title>
            <Subtitle>Seasonal planting tips and early access to sales, once a month.</Subtitle>
          </div>
          {submitted ? (
            <Thanks role="status"><Icon name="check" /> Thanks! You're on the list.</Thanks>
          ) : (
            <Form onSubmit={handleSubmit}>
              <EmailInput type="email" required placeholder="you@example.com" aria-label="Email address" />
              <Button type="submit" variant="secondary" size="lg">Subscribe</Button>
            </Form>
          )}
        </Box>
      </Container>
    </PageSection>
  );
}
