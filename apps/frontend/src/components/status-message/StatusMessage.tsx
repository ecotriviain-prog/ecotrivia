import { ReactNode } from 'react';
import { Button } from '../button';
import { Icon, IconName } from '../icon';
import { Heading, Text } from '../typography';
import { Content, IconCircle, Spinner, StatusTone, Wrapper } from './StatusMessage.style';

interface Props {
  title?: string;
  icon?: IconName;
  tone?: StatusTone;
  children?: ReactNode;
  action?: ReactNode;
}

const DEFAULT_ICON: Record<StatusTone, IconName> = { info: 'sprout', error: 'alert', success: 'check' };

export function StatusMessage({ title, icon, tone = 'info', children, action }: Props) {
  return (
    <Wrapper role={tone === 'error' ? 'alert' : 'status'}>
      <IconCircle $tone={tone}>
        <Icon name={icon ?? DEFAULT_ICON[tone]} size={28} />
      </IconCircle>
      <Content>
        {title && <Heading level={2} variant="headlineSm">{title}</Heading>}
        {children && <Text tone="secondary">{children}</Text>}
      </Content>
      {action}
    </Wrapper>
  );
}

export function Loader({ label = 'Loading…' }: { label?: string }) {
  return (
    <Wrapper role="status">
      <Spinner aria-hidden />
      <Text tone="muted" variant="bodySm">{label}</Text>
    </Wrapper>
  );
}

/** A plain reason for a failed load: no raw "Failed to fetch" or server internals for shoppers. */
export function loadErrorText(error?: Error) {
  if (!error || error instanceof TypeError || /fetch|network/i.test(error.message)) {
    return 'Check your internet connection and try again.';
  }
  return 'Something went wrong on our side. Please try again in a moment.';
}

/** Something didn't load: what, why in plain words, and a "Try again" that loads it again in place. */
export function LoadError({ title, error, onRetry }: { title: string; error?: Error; onRetry: () => void }) {
  return (
    <StatusMessage
      tone="error"
      icon="alert"
      title={title}
      action={<Button variant="secondary" onClick={onRetry}>Try again</Button>}
    >
      {loadErrorText(error)}
    </StatusMessage>
  );
}
