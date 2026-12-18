import { AdminCategory, AdminGuide, AdminGuideProduct, GUIDE_LIMITS as L, GuideInput, guidePath, guideWordCount, MediaAsset, slugify } from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Button, Field, FormError, FormRow, Input, Select, Switch, TextArea } from '@/components';
import { adminMediaApi } from '@/services';
import { GuideBody } from '@/app/guides/components/guide-body';
import { ImageSlot } from '../../../hero-slides/components/image-slot';
import { Form, FormActions, FormIntro, FormTitle, Hint } from '../../../shared/AdminUi.style';
import { ProductPicker } from '../product-picker';
import { BodyTabs, CoverRow, FormatHelp, Preview, SlugPreview } from './GuideForm.style';

interface Props {
  initial?: AdminGuide;
  /** Categories in tree order with their level (0 = top), for "Filed under". */
  categories: { category: AdminCategory; depth: number }[];
  onSubmit: (input: GuideInput) => Promise<void>;
  onCancel: () => void;
}

export function GuideForm({ initial, categories, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const [summary, setSummary] = useState(initial?.summary ?? '');
  const [body, setBody] = useState(initial?.body ?? '');
  const [preview, setPreview] = useState(false);
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? '');
  const [cover, setCover] = useState<MediaAsset | null>(initial?.cover ?? null);
  const [products, setProducts] = useState<AdminGuideProduct[]>(initial?.products ?? []);
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? false);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  // Pictures uploaded here but not saved: deleted if the form closes without saving.
  const pending = useRef(new Set<string>());
  const saved = useRef(false);
  useEffect(
    () => () => {
      if (!saved.current) pending.current.forEach((id) => adminMediaApi.discard(id).catch(() => undefined));
    },
    [],
  );
  const changeCover = (next: MediaAsset | null) => {
    if (cover && pending.current.delete(cover.id)) adminMediaApi.discard(cover.id).catch(() => undefined);
    if (next) pending.current.add(next.id);
    setCover(next);
  };

  const effectiveSlug = slugTouched ? slug : slugify(title);
  const words = guideWordCount(body);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(undefined);
    try {
      await onSubmit({
        title: title.trim(),
        slug: effectiveSlug || undefined,
        summary: summary.trim(),
        body: body.trim(),
        coverId: cover?.id ?? null,
        categoryId: categoryId || null,
        productIds: products.map((p) => p.productId),
        isPublished,
      });
      saved.current = true;
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  const heading = initial ? `Edit “${initial.title}”` : 'New guide';
  const ready = title.trim().length >= L.titleMin && summary.trim().length >= L.summaryMin && body.trim().length >= L.bodyMin;

  return (
    <Form onSubmit={handleSubmit} aria-label={heading}>
      <FormTitle id="guide-form-title">{heading}</FormTitle>
      <FormIntro>
        Guides answer what shoppers search for (“how to care for a snake plant”) and point them to the right products.
        Write in your own words: copied text doesn't rank.
      </FormIntro>

      <Field>
        <span>Title <Hint>(the words people search for, e.g. “How to repot a plant, step by step”)</Hint></span>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} required minLength={L.titleMin} maxLength={L.titleMax} />
      </Field>

      <FormRow>
        <Field>
          <span>Link name <Hint>(used in the address; keep it once published)</Hint></span>
          <Input
            value={effectiveSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
            }}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title="Lowercase letters, numbers and single hyphens"
            maxLength={80}
            required
          />
          <SlugPreview>{guidePath(effectiveSlug || '…')}</SlugPreview>
        </Field>
        <Field>
          <span>Filed under <Hint>(optional · links to that category)</Hint></span>
          <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">— None —</option>
            {categories.map(({ category: c, depth }) => (
              <option key={c.id} value={c.id}>{'\u00A0\u00A0\u00A0\u00A0'.repeat(depth)}{depth > 0 ? '↳ ' : ''}{c.name}</option>
            ))}
          </Select>
        </Field>
      </FormRow>

      <Field>
        <span>Summary <Hint>(1–2 sentences: under the title, on guide cards and in search results)</Hint></span>
        <TextArea value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} required minLength={L.summaryMin} maxLength={L.summaryMax} />
      </Field>

      <Field as="div">
        <span>Article <Hint>({words} words · aim for 400 or more)</Hint></span>
        <BodyTabs role="tablist" aria-label="Article view">
          <button type="button" role="tab" aria-selected={!preview} onClick={() => setPreview(false)}>Write</button>
          <button type="button" role="tab" aria-selected={preview} onClick={() => setPreview(true)} disabled={!body.trim()}>Preview</button>
        </BodyTabs>
        {preview ? (
          <Preview><GuideBody body={body} /></Preview>
        ) : (
          <TextArea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={18}
            required
            minLength={L.bodyMin}
            maxLength={L.bodyMax}
            aria-label="Article text"
            placeholder={'Start with a short introduction.\n\n## Light\n\nWhere the plant grows best…\n\n## Watering\n\n- In summer, …\n- In winter, …'}
          />
        )}
        <FormatHelp>
          <code>## Heading</code> <code>### Smaller heading</code> <code>- list item</code> <code>**bold**</code>{' '}
          <code>[link text](/collections/indoor-plants)</code> · leave a blank line between paragraphs. Link to your own
          products, collections and other guides: it helps shoppers and search engines.
        </FormatHelp>
      </Field>

      <CoverRow>
        <ImageSlot kind="promo" value={cover ?? undefined} onUploaded={changeCover} disabled={saving} />
        <div>
          <p>Cover picture (4 : 3), shown above the article and on guide cards.</p>
          <p>{cover ? 'Remove it to use the first recommended product’s photo instead.' : 'Without one, the first recommended product’s photo is used.'}</p>
          {cover && (
            <Button type="button" size="sm" variant="ghost" startIcon="trash" onClick={() => changeCover(null)} disabled={saving}>
              Remove picture
            </Button>
          )}
        </div>
      </CoverRow>

      <Field as="div">
        <span>Recommended products <Hint>(shown under the article, in this order)</Hint></span>
        <ProductPicker items={products} onChange={setProducts} max={L.maxProducts} disabled={saving} />
      </Field>

      <Switch
        checked={isPublished}
        onChange={setIsPublished}
        label={isPublished ? 'Published on the store' : 'Draft (only admins can see it here)'}
      />

      {error && <FormError role="alert">{error}</FormError>}

      <FormActions>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving || !ready}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add guide'}
        </Button>
      </FormActions>
    </Form>
  );
}
