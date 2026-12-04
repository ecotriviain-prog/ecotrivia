import { NEWSLETTER_EMAIL_MAX } from '@ecotrivia/shared-utility';
import { Icon } from '../icon';
import { useSubscribe } from './useSubscribe';
import { Field, Form, Label, Message } from './FooterNewsletter.style';

/** Footer sign-up: one email box with an arrow button, under the logo. */
export function FooterNewsletter() {
  const { email, setEmail, sending, error, done, submit } = useSubscribe('FOOTER');

  if (done) {
    return <Message role="status"><Icon name="check" size={16} /> Thanks! You're on the list.</Message>;
  }
  return (
    <Form onSubmit={submit} noValidate aria-label="Newsletter sign-up">
      <Label htmlFor="footer-newsletter">Get plant tips and offers by email</Label>
      <Field>
        <input
          id="footer-newsletter"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={NEWSLETTER_EMAIL_MAX}
          placeholder="Enter email address"
          aria-invalid={!!error}
          aria-describedby={error ? 'footer-newsletter-error' : undefined}
        />
        <button type="submit" disabled={sending} aria-label="Subscribe">
          <Icon name="arrowRight" size={20} />
        </button>
      </Field>
      {error && <Message $error id="footer-newsletter-error" role="alert"><Icon name="alert" size={16} /> {error}</Message>}
    </Form>
  );
}
