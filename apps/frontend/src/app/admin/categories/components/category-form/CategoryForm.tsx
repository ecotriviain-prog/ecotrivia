import {
  AdminCategory,
  CATEGORY_MAX_DEPTH,
  CategoryInput,
  effectiveProductType,
  PRODUCT_TYPE_SPECS,
  PRODUCT_TYPES,
  ProductType,
  slugify,
} from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { Button, Field, FormError, FormRow, Input, Select, Switch, TextArea } from '@/components';
import { Form, FormActions, FormIntro, FormTitle, Hint } from '../../../shared/AdminUi.style';
import { SlugPreview } from './CategoryForm.style';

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
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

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
      });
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
          <span>Icon <Hint>(an emoji for now)</Hint></span>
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
          <SlugPreview>/shop?category={effectiveSlug || '…'}</SlugPreview>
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
