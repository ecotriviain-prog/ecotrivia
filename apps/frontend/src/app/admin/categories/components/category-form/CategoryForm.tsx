import {
  AdminCategory,
  CATEGORY_ABOUT_MAX_LENGTH,
  CATEGORY_FAQ_MAX,
  CATEGORY_SEARCH_PHRASE_MAX,
  CATEGORY_MAX_DEPTH,
  CategoryInput,
  MediaAsset,
  effectiveProductType,
  PRODUCT_TYPE_SPECS,
  PRODUCT_TYPES,
  ProductType,
  slugify,
} from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Button, Field, FormError, FormRow, Input, Select, Switch, TextArea } from '@/components';
import { adminMediaApi } from '@/services';
import { ImageSlot } from '../../../hero-slides/components/image-slot';
import { FaqDraft, FaqEditor, faqProblem, newFaqDraft } from '../../../products/components/faq-editor';
import { Form, FormActions, FormIntro, FormTitle, Hint } from '../../../shared/AdminUi.style';
import { PhotoHelp, PhotoRow, SlugPreview } from './CategoryForm.style';

interface Props {
  /** Present when editing. */
  initial?: AdminCategory;
  /** Pre-selected parent when adding a subcategory. */
  parentId?: string | null;
  /** All categories in tree order with their level (0 = top). */
  parents: { category: AdminCategory; depth: number }[];
  onSubmit: (input: CategoryInput) => Promise<void>;
  onCancel: () => void;
}

export function CategoryForm({ initial, parentId = null, parents, onSubmit, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const [icon, setIcon] = useState(initial?.icon ?? '🌿');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [parent, setParent] = useState<string>(initial?.parentId ?? parentId ?? '');
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [productType, setProductType] = useState<ProductType | ''>(initial?.productType ?? '');
  const [image, setImage] = useState<MediaAsset | null>(initial?.image ?? null);
  const [about, setAbout] = useState(initial?.about ?? '');
  const [searchPhrase, setSearchPhrase] = useState(initial?.searchPhrase ?? '');
  const [faqs, setFaqs] = useState<FaqDraft[]>(() => (initial?.faqs ?? []).map((f) => newFaqDraft(f.question, f.answer)));
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  // Photos uploaded here but not saved: deleted if the form closes without saving.
  const pending = useRef(new Set<string>());
  const saved = useRef(false);
  useEffect(
    () => () => {
      if (!saved.current) pending.current.forEach((id) => adminMediaApi.discard(id).catch(() => undefined));
    },
    [],
  );
  /** A new upload (or removal) replaces the photo; an unsaved earlier upload is dropped right away. */
  const changeImage = (next: MediaAsset | null) => {
    if (image && pending.current.delete(image.id)) adminMediaApi.discard(image.id).catch(() => undefined);
    if (next) pending.current.add(next.id);
    setImage(next);
  };

  const effectiveSlug = slugTouched ? slug : slugify(name);
  // Can't go inside itself or anything below it; the deepest level can't take children.
  const below = new Set<string>(initial ? [initial.id] : []);
  parents.forEach(({ category }) => category.parentId && below.has(category.parentId) && below.add(category.id));
  const parentOptions = parents.filter(({ category, depth }) => depth < CATEGORY_MAX_DEPTH - 1 && !below.has(category.id));
  const inherited = parent ? effectiveProductType(parent, parents.map((p) => p.category)) : undefined;
  const inheritLabel = parent
    ? `Same as “${parents.find((p) => p.category.id === parent)?.category.name}” (${inherited ? PRODUCT_TYPE_SPECS[inherited].label : 'chosen per product'})`
    : 'Mixed: chosen for each product';
  const shown = productType || inherited;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (faqs.some((f) => faqProblem(f))) {
      setShowErrors(true);
      setError('Each question needs an answer (or remove it).');
      return;
    }
    setSaving(true);
    setError(undefined);
    try {
      await onSubmit({
        name: name.trim(),
        slug: effectiveSlug || undefined,
        icon: icon.trim(),
        description: description.trim(),
        parentId: parent || null,
        isActive,
        productType: productType || null,
        imageId: image?.id ?? null,
        about: about.trim(),
        searchPhrase: searchPhrase.trim(),
        faqs: faqs
          .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
          .filter((f) => f.question || f.answer),
      });
      saved.current = true;
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  const title = initial ? `Edit “${initial.name}”` : parent ? 'New subcategory' : 'New category';

  return (
    <Form onSubmit={handleSubmit} aria-label={title}>
      <FormTitle id="category-form-title">{title}</FormTitle>
      <FormIntro>Categories group products on the shop page. Link one from the header menu to show it there.</FormIntro>

      <FormRow>
        <Field>
          Name
          <Input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={60} placeholder="Indoor plants" />
        </Field>
        <Field>
          <span>Icon <Hint>(an emoji: shown in admin lists, and on the store when there's no photo)</Hint></span>
          <Input value={icon} onChange={(e) => setIcon(e.target.value)} required maxLength={8} placeholder="🌿" />
        </Field>
      </FormRow>

      <FormRow>
        <Field>
          <span>Link name <Hint>(used in the address)</Hint></span>
          <Input
            value={effectiveSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
            }}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title="Lowercase letters, numbers and single hyphens"
            maxLength={60}
            required
          />
          <SlugPreview>/collections/{effectiveSlug || '…'}</SlugPreview>
        </Field>
        <Field>
          <span>Inside <Hint>(optional · up to {CATEGORY_MAX_DEPTH} levels)</Hint></span>
          <Select value={parent} onChange={(e) => setParent(e.target.value)}>
            <option value="">— Top level —</option>
            {parentOptions.map(({ category: p, depth }) => (
              <option key={p.id} value={p.id}>
                {'\u00A0\u00A0\u00A0\u00A0'.repeat(depth)}{depth > 0 ? '↳ ' : ''}{p.icon} {p.name}
              </option>
            ))}
          </Select>
        </Field>
      </FormRow>

      <Field>
        Description
        <TextArea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          maxLength={300}
          placeholder="Shown on the category page and in search results."
        />
      </Field>

      <Field>
        <span>Products in it are <Hint>(decides the details the product form asks for)</Hint></span>
        <Select value={productType} onChange={(e) => setProductType(e.target.value as ProductType | '')}>
          <option value="">{inheritLabel}</option>
          {PRODUCT_TYPES.map((t) => (
            <option key={t} value={t}>{PRODUCT_TYPE_SPECS[t].label}</option>
          ))}
        </Select>
        <Hint>
          {shown
            ? PRODUCT_TYPE_SPECS[shown].description
            : 'Each product picks its own type, e.g. a gift category holding plants and pots.'}
          {' '}Subcategories follow this unless they choose their own.
        </Hint>
      </Field>

      <PhotoRow>
        <ImageSlot kind="tile" value={image ?? undefined} onUploaded={changeImage} disabled={saving} />
        <PhotoHelp>
          <p>
            Shown in a circle in the home page's category band. Choose a photo that still reads when small,
            with the subject in the middle (the corners are cut off).
          </p>
          <p>
            {image
              ? 'Remove it to go back to a photo taken automatically from a product in this category.'
              : 'Without one, the store uses a photo of a product in this category (in-stock and featured products first).'}
          </p>
          {image && (
            <Button type="button" size="sm" variant="ghost" startIcon="trash" onClick={() => changeImage(null)} disabled={saving}>
              Remove photo
            </Button>
          )}
        </PhotoHelp>
      </PhotoRow>

      <Field>
        <span>Search phrase <Hint>(optional · what people type into Google to find these products)</Hint></span>
        <Input
          value={searchPhrase}
          onChange={(e) => setSearchPhrase(e.target.value)}
          maxLength={CATEGORY_SEARCH_PHRASE_MAX}
          placeholder="Ceramic Pots for Plants"
        />
        <Hint>
          Becomes this collection's Google title, and is added to its products' titles (“Star Ceramic Pot – {searchPhrase.trim() || 'Ceramic Pots for Plants'} at ₹499”).
          Subcategories without their own use this one for their products.
        </Hint>
      </Field>

      <Field>
        <span>About this category <Hint>(optional · shown under its products, and read by search engines)</Hint></span>
        <TextArea
          value={about}
          onChange={(e) => setAbout(e.target.value)}
          rows={7}
          maxLength={CATEGORY_ABOUT_MAX_LENGTH}
          placeholder="What's in this category, who it suits and how to choose. Leave a blank line between paragraphs."
        />
        <Hint>
          Aim for 100–250 words of your own wording: the words shoppers search for, said naturally. {about.trim().split(/\s+/).filter(Boolean).length} words.
        </Hint>
      </Field>

      <Field as="div">
        <span>Common questions <Hint>(optional · shown after the about text)</Hint></span>
        <FaqEditor faqs={faqs} onChange={setFaqs} showErrors={showErrors} disabled={saving} max={CATEGORY_FAQ_MAX} owner="a category" />
      </Field>

      <Switch checked={isActive} onChange={setIsActive} label="Show on the store" />

      {error && <FormError role="alert">{error}</FormError>}

      <FormActions>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving || name.trim().length < 2}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add category'}
        </Button>
      </FormActions>
    </Form>
  );
}
