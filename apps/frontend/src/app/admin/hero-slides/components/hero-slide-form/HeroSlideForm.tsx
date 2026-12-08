import { AdminHeroSlide, HERO_ALT_MAX_LENGTH, HeroSlideInput, MediaAsset } from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Button, Field, FormError, FormRow, Input, Switch } from '@/components';
import { adminMediaApi } from '@/services';
import { fromLocalInput, toLocalInput } from '../../../announcements/utils/dates';
import { Form, FormActions, FormIntro, FormTitle, Hint } from '../../../shared/AdminUi.style';
import { ImageSlot } from '../image-slot';
import { Images } from './HeroSlideForm.style';

interface Props {
  /** Present when editing. */
  initial?: AdminHeroSlide;
  onSubmit: (input: HeroSlideInput) => Promise<void>;
  onCancel: () => void;
}

export function HeroSlideForm({ initial, onSubmit, onCancel }: Props) {
  const [desktop, setDesktop] = useState<MediaAsset | undefined>(initial?.desktopImage);
  const [mobile, setMobile] = useState<MediaAsset | undefined>(initial?.mobileImage);
  const [altText, setAltText] = useState(initial?.altText ?? '');
  const [linkUrl, setLinkUrl] = useState(initial?.linkUrl ?? '');
  const [startsAt, setStartsAt] = useState(toLocalInput(initial?.startsAt));
  const [endsAt, setEndsAt] = useState(toLocalInput(initial?.endsAt));
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  // Images uploaded in this form but not saved yet. If the form closes without saving,
  // they are deleted so unused files don't pile up in storage.
  const pending = useRef(new Set<string>());
  const saved = useRef(false);
  useEffect(
    () => () => {
      if (!saved.current) pending.current.forEach((id) => adminMediaApi.discard(id).catch(() => undefined));
    },
    [],
  );

  /** A new upload replaces the slot's image; an unsaved earlier upload is dropped right away. */
  const replace = (current: MediaAsset | undefined, next: MediaAsset, set: (a: MediaAsset) => void) => {
    if (current && pending.current.delete(current.id)) adminMediaApi.discard(current.id).catch(() => undefined);
    pending.current.add(next.id);
    set(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!desktop || !mobile) return setError('Add both banners: one for computers and one for phones.');
    setSaving(true);
    setError(undefined);
    try {
      await onSubmit({
        altText: altText.trim(),
        linkUrl: linkUrl.trim() || null,
        desktopImageId: desktop.id,
        mobileImageId: mobile.id,
        isActive,
        startsAt: fromLocalInput(startsAt),
        endsAt: fromLocalInput(endsAt),
      });
      saved.current = true;
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  const title = initial ? 'Edit banner' : 'New banner';

  return (
    <Form onSubmit={handleSubmit} aria-label={title}>
      <FormTitle id="hero-form-title">{title}</FormTitle>
      <FormIntro>
        A banner needs two images with the text designed into them: a wide one for computers and tablets, and a tall
        one for phones. They are trimmed to shape and saved in several sizes, so every screen loads only what it needs.
        Keep the words and buttons in the picture away from the bottom centre (the slide dots sit there) and the
        left and right edges (arrows appear there on hover).
      </FormIntro>

      <Images>
        <ImageSlot kind="hero-desktop" value={desktop} onUploaded={(a) => replace(desktop, a, setDesktop)} disabled={saving} />
        <ImageSlot kind="hero-mobile" value={mobile} onUploaded={(a) => replace(mobile, a, setMobile)} disabled={saving} />
      </Images>

      <Field>
        <span>What the banner says <Hint>(read aloud to blind shoppers and used by Google)</Hint></span>
        <Input
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          required
          minLength={3}
          maxLength={HERO_ALT_MAX_LENGTH}
          placeholder="Monsoon sale: up to 40% off indoor plants"
        />
      </Field>

      <Field>
        <span>Opens when clicked <Hint>(optional: a page like /shop?category=pots, or https://…)</Hint></span>
        <Input
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
          placeholder="/shop?sale=1"
          pattern="(/|https://).*"
          title="Start with / or https://"
        />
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

      {error && <FormError role="alert">{error}</FormError>}

      <FormActions>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving || !desktop || !mobile || altText.trim().length < 3}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add banner'}
        </Button>
      </FormActions>
    </Form>
  );
}
