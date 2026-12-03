import { ANNOUNCEMENT_MAX_LENGTH, AdminAnnouncement, AnnouncementInput } from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { AnnouncementTicker, Button, Field, FormError, FormRow, Input, Switch, Text } from '@/components';
import { fromLocalInput, toLocalInput } from '../../utils/dates';
import { Actions, Counter, Form, Hint, Preview, Title } from './AnnouncementForm.style';

interface Props {
  /** Present when editing; absent when creating. */
  initial?: AdminAnnouncement;
  onSubmit: (input: AnnouncementInput) => Promise<void>;
  onCancel: () => void;
}

export function AnnouncementForm({ initial, onSubmit, onCancel }: Props) {
  const [emoji, setEmoji] = useState(initial?.emoji ?? '');
  const [message, setMessage] = useState(initial?.message ?? '');
  const [linkUrl, setLinkUrl] = useState(initial?.linkUrl ?? '');
  const [startsAt, setStartsAt] = useState(toLocalInput(initial?.startsAt));
  const [endsAt, setEndsAt] = useState(toLocalInput(initial?.endsAt));
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(undefined);
    try {
      await onSubmit({
        message: message.trim(),
        emoji: emoji.trim() || null,
        linkUrl: linkUrl.trim() || null,
        isActive,
        startsAt: fromLocalInput(startsAt),
        endsAt: fromLocalInput(endsAt),
      });
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  const draft = message.trim() ? [{ id: 'draft', message: message.trim(), emoji: emoji.trim() || undefined }] : [];

  return (
    <Form onSubmit={handleSubmit} aria-label={initial ? 'Edit announcement' : 'New announcement'}>
      <Title>{initial ? 'Edit announcement' : 'New announcement'}</Title>

      <FormRow>
        <Field>
          <span>Emoji <Hint>(optional)</Hint></span>
          <Input value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={8} placeholder="e.g. 🚚" />
        </Field>
        <Field>
          <span>Link <Hint>(optional)</Hint></span>
          <Input
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="/shop?category=seeds-bulbs or https://…"
          />
        </Field>
      </FormRow>

      <Field>
        Message
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={ANNOUNCEMENT_MAX_LENGTH}
          placeholder="Free shipping on orders above ₹999"
          required
        />
        <Counter>{message.length}/{ANNOUNCEMENT_MAX_LENGTH}</Counter>
      </Field>

      <FormRow>
        <Field>
          <span>Show from <Hint>(optional)</Hint></span>
          <Input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
        </Field>
        <Field>
          <span>Show until <Hint>(optional)</Hint></span>
          <Input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
        </Field>
      </FormRow>

      <Switch checked={isActive} onChange={setIsActive} label="Show on the store" />

      {draft.length > 0 && (
        <Preview>
          <Text variant="labelMd" tone="muted">Preview</Text>
          <AnnouncementTicker items={draft} />
        </Preview>
      )}

      {error && <FormError role="alert">{error}</FormError>}

      <Actions>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving || !message.trim()}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add announcement'}
        </Button>
      </Actions>
    </Form>
  );
}
