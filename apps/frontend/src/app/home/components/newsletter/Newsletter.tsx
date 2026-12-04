import { NEWSLETTER_EMAIL_MAX } from '@ecotrivia/shared-utility';
import { Button, Container, Icon, PageSection, useSubscribe } from '@/components';
import { Box, EmailInput, Form, Problem, Subtitle, Thanks, Title } from './Newsletter.style';

/** Home-page sign-up band, saved to the same list as the footer form. */
export function Newsletter() {
  const { email, setEmail, sending, error, done, submit } = useSubscribe('HOME');

  return (
    <PageSection>
      <Container>
        <Box>
          <div>
            <Title>Grow with us</Title>
            <Subtitle>Planting tips and offers, straight to your inbox.</Subtitle>
          </div>
          {done ? (
            <Thanks role="status"><Icon name="check" /> Thanks! You're on the list.</Thanks>
          ) : (
            <div>
              <Form onSubmit={submit} noValidate>
                <EmailInput
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={NEWSLETTER_EMAIL_MAX}
                  placeholder="you@example.com"
                  aria-label="Email address"
                  aria-invalid={!!error}
                />
                <Button type="submit" variant="secondary" size="lg" disabled={sending}>{sending ? 'Subscribing…' : 'Subscribe'}</Button>
              </Form>
              {error && <Problem role="alert"><Icon name="alert" size={16} /> {error}</Problem>}
            </div>
          )}
        </Box>
      </Container>
    </PageSection>
  );
}
