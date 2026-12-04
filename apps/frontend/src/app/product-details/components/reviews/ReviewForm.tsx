import {
  MEDIA_ACCEPTED_TYPES, MyReviewState, Review, REVIEW_LIMITS as L, ReviewPhoto,
} from '@ecotrivia/shared-utility';
import { useRef, useState } from 'react';
import { Button, Field, FormError, IconButton, Input, Modal, TextArea } from '@/components';
import { reviewsApi } from '@/services';
import { Actions, Counter, FormBody, PhotoAdd, PhotoList, StarPicker } from './ReviewsSection.style';

const STAR_WORDS = ['', 'Poor', 'Not great', 'Okay', 'Good', 'Loved it'];

interface Props {
  slug: string;
  productName: string;
  current?: Review;
  onClose: () => void;
  onSaved: (state?: MyReviewState) => void;
}

/** Write or edit the customer's own review: stars, optional title, text and up to 3 photos. */
export function ReviewForm({ slug, productName, current, onClose, onSaved }: Props) {
  const [rating, setRating] = useState(current?.rating ?? 0);
  const [title, setTitle] = useState(current?.title ?? '');
  const [body, setBody] = useState(current?.body ?? '');
  const [photos, setPhotos] = useState<ReviewPhoto[]>(current?.photos ?? []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [tried, setTried] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  /** Photos uploaded in this sitting: dropped again if the form is closed without saving. */
  const fresh = useRef(new Set<string>());

  const bodyLen = body.trim().length;
  const problems = [
    !rating && 'Choose how many stars.',
    bodyLen < L.bodyMin && `Write at least ${L.bodyMin} characters about it.`,
  ].filter(Boolean) as string[];

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(undefined);
    setUploading(true);
    try {
      for (const f of [...files].slice(0, L.maxPhotos - photos.length)) {
        const asset = await reviewsApi.uploadPhoto(f);
        fresh.current.add(asset.id);
        setPhotos((p) => [...p, { id: asset.id, variants: asset.variants }]);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const removePhoto = (id: string) => {
    setPhotos((p) => p.filter((x) => x.id !== id));
    if (fresh.current.has(id)) {
      fresh.current.delete(id);
      void reviewsApi.discardPhoto(id).catch(() => undefined);
    }
  };

  const close = () => {
    for (const id of fresh.current) void reviewsApi.discardPhoto(id).catch(() => undefined);
    onClose();
  };

  const save = async () => {
    setTried(true);
    if (problems.length) return;
    setSaving(true);
    setError(undefined);
    try {
      const state = await reviewsApi.save(slug, { rating, title: title.trim() || null, body: body.trim(), photoIds: photos.map((p) => p.id) });
      fresh.current.clear();
      onSaved(state);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete your review? This can’t be undone.')) return;
    setSaving(true);
    try {
      await reviewsApi.remove(slug);
      for (const id of fresh.current) void reviewsApi.discardPhoto(id).catch(() => undefined);
      onSaved({ canReview: true });
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={saving ? undefined : close} labelledBy="review-form-title">
      <FormBody onSubmit={(e) => { e.preventDefault(); void save(); }} noValidate>
        <h2 id="review-form-title">{current ? 'Edit your review' : 'Write a review'}</h2>
        <p>{productName}</p>

        <fieldset>
          <legend>Your rating</legend>
          <StarPicker aria-invalid={tried && !rating}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} data-on={n <= rating || undefined} title={STAR_WORDS[n]}>
                <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} aria-label={`${n} ${n === 1 ? 'star' : 'stars'}: ${STAR_WORDS[n]}`} />
                ★
              </label>
            ))}
            <span aria-live="polite">{STAR_WORDS[rating]}</span>
          </StarPicker>
        </fieldset>

        <Field>
          Title <small>(optional)</small>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={L.titleMax} placeholder="Healthy and well packed" />
        </Field>

        <Field>
          Your review
          <TextArea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={L.bodyMax}
            rows={5}
            placeholder="How did it arrive? How is it doing now?"
            aria-invalid={tried && bodyLen < L.bodyMin}
            aria-describedby="review-count"
          />
          <Counter id="review-count">{bodyLen}/{L.bodyMax}</Counter>
        </Field>

        <div>
          <strong>Photos</strong> <small>(optional, up to {L.maxPhotos})</small>
          <PhotoList>
            {photos.map((p, i) => (
              <li key={p.id}>
                <img src={p.variants[0]?.url} alt={`Your photo ${i + 1}`} />
                <IconButton icon="close" size="sm" aria-label={`Remove photo ${i + 1}`} onClick={() => removePhoto(p.id)} disabled={saving} />
              </li>
            ))}
            {photos.length < L.maxPhotos && (
              <li>
                <PhotoAdd>
                  <input
                    ref={fileRef}
                    type="file"
                    accept={MEDIA_ACCEPTED_TYPES.join(',')}
                    multiple
                    onChange={(e) => addFiles(e.target.files)}
                    disabled={uploading || saving}
                    aria-label="Add photos"
                  />
                  <span aria-hidden>{uploading ? '…' : '+'}</span>
                  <small>{uploading ? 'Uploading' : 'Add photo'}</small>
                </PhotoAdd>
              </li>
            )}
          </PhotoList>
        </div>

        {tried && problems.length > 0 && <FormError role="alert">{problems.join(' ')}</FormError>}
        {error && <FormError role="alert">{error}</FormError>}

        <Actions>
          {current && <Button type="button" variant="ghost" data-left onClick={remove} disabled={saving}>Delete review</Button>}
          <Button type="button" variant="outlined" onClick={close} disabled={saving}>Cancel</Button>
          <Button type="submit" disabled={saving || uploading}>{saving ? 'Saving…' : current ? 'Save changes' : 'Post review'}</Button>
        </Actions>
      </FormBody>
    </Modal>
  );
}
