import {
  AdminCategory,
  AdminProduct,
  DEFAULT_VARIANT_NAME,
  MediaAsset,
  PRODUCT_BADGE_LABEL,
  PRODUCT_LIMITS,
  ProductBadge,
  ProductInput,
  ProductStatus,
  slugify,
} from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button, Field, FormError, FormRow, Heading, Icon, Input, Loader, Select, StatusMessage, Switch, TextArea } from '@/components';
import { PATHS } from '@/router/paths';
import { adminCategoriesApi, adminMediaApi, adminProductsApi } from '@/services';
import { Hint } from '../shared/AdminUi.style';
import { HighlightDraft, HighlightEditor, newHighlightDraft } from './components/highlight-editor';
import { PhotoDraft, PhotoManager } from './components/photo-manager';
import { newVariantDraft, VariantDraft, VariantEditor, variantProblems } from './components/variant-editor';
import {
  Bar,
  BarActions,
  BarTitle,
  Checklist,
  Columns,
  Page,
  Panel,
  PanelHead,
  Problems,
  SaveState,
  Stack,
  StatusChoice,
  UrlPreview,
} from './ProductEditPage.style';

const STATUS_CHOICES: { value: ProductStatus; label: string; help: string }[] = [
  { value: 'DRAFT', label: 'Draft', help: 'Only admins see it. Finish it at your own pace.' },
  { value: 'ACTIVE', label: 'On the store', help: 'Shoppers can find and buy it.' },
  { value: 'ARCHIVED', label: 'Archived', help: 'Taken off the store; kept for past orders.' },
];

interface Draft {
  name: string;
  slug: string;
  description: string;
  status: ProductStatus;
  badge: ProductBadge | '';
  categoryId: string;
  hasOptions: boolean;
  optionLabel: string;
  variants: VariantDraft[];
  photos: PhotoDraft[];
  highlights: HighlightDraft[];
  tags: string;
  isFeatured: boolean;
}

const emptyDraft = (): Draft => ({
  name: '',
  slug: '',
  description: '',
  status: 'DRAFT',
  badge: '',
  categoryId: '',
  hasOptions: false,
  optionLabel: '',
  variants: [newVariantDraft(DEFAULT_VARIANT_NAME)],
  photos: [],
  highlights: [],
  tags: '',
  isFeatured: false,
});

const toDraft = (p: AdminProduct): Draft => {
  const hasOptions = p.variants.length > 1 || (p.variants[0] && p.variants[0].name !== DEFAULT_VARIANT_NAME);
  return {
    name: p.name,
    slug: p.slug,
    description: p.description,
    status: p.status,
    badge: p.badge ?? '',
    categoryId: p.categoryId,
    hasOptions,
    optionLabel: p.optionLabel ?? '',
    variants: p.variants.map((v) => ({
      key: v.id,
      id: v.id,
      name: v.name,
      sku: v.sku ?? '',
      price: String(v.price),
      compareAtPrice: v.compareAtPrice != null ? String(v.compareAtPrice) : '',
      stock: String(v.stock),
    })),
    photos: p.photos.map((ph) => ({ image: ph.image, alt: ph.alt })),
    highlights: p.highlights.map((h) => newHighlightDraft(h.label, h.value)),
    tags: p.tags.join(', '),
    isFeatured: p.isFeatured,
  };
};

const toInput = (d: Draft): ProductInput => ({
  name: d.name.trim(),
  slug: d.slug.trim() || undefined,
  description: d.description.trim(),
  status: d.status,
  badge: d.badge || null,
  categoryId: d.categoryId,
  optionLabel: d.hasOptions ? d.optionLabel.trim() || null : null,
  variants: d.variants.map((v) => ({
    id: v.id,
    name: d.hasOptions ? v.name.trim() : DEFAULT_VARIANT_NAME,
    sku: v.sku.trim() || null,
    price: Number(v.price),
    compareAtPrice: v.compareAtPrice.trim() ? Number(v.compareAtPrice) : null,
    stock: Number(v.stock),
  })),
  photos: d.photos.map((p) => ({ imageId: p.image.id, alt: p.alt.trim() })),
  highlights: d.highlights
    .map((h) => ({ label: h.label.trim(), value: h.value.trim() }))
    .filter((h) => h.label || h.value),
  tags: d.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean),
  isFeatured: d.isFeatured,
});

/** Everything that would stop a save, in reading order. */
function problemsOf(d: Draft): string[] {
  const out: string[] = [];
  if (d.name.trim().length < 2) out.push('Give the product a name.');
  if (!d.categoryId) out.push('Choose a category.');
  if (d.variants.some((v) => Object.keys(variantProblems(v, d.hasOptions)).length)) out.push('Fix the marked prices / stock boxes.');
  const names = d.variants.map((v) => v.name.trim().toLowerCase());
  if (d.hasOptions && new Set(names).size !== names.length) out.push('Two options have the same name.');
  if (d.photos.some((p) => p.alt.trim().length < PRODUCT_LIMITS.altMin)) out.push('Describe every photo in a few words (at least 3 characters).');
  if (d.highlights.some((h) => !!h.label.trim() !== !!h.value.trim())) out.push('Fill in both sides of each highlight, or remove it.');
  if (d.status === 'ACTIVE' && !d.photos.length) out.push('Add at least one photo before putting the product on the store.');
  return out;
}

/** Full-page add / edit form for one product: /admin/products/new and /admin/products/:id. */
export function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id;
  const navigate = useNavigate();
  const location = useLocation();

  const [categories, setCategories] = useState<AdminCategory[]>();
  const [product, setProduct] = useState<AdminProduct>();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [baseline, setBaseline] = useState(() => JSON.stringify(toInput(emptyDraft())));
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(!!(location.state as { saved?: boolean } | null)?.saved);

  // Photos uploaded here but not saved into the product: deleted if the page is left without saving.
  const pending = useRef(new Set<string>());
  useEffect(() => () => pending.current.forEach((m) => adminMediaApi.discard(m).catch(() => undefined)), []);

  useEffect(() => {
    let live = true;
    Promise.all([adminCategoriesApi.list(), id ? adminProductsApi.get(id) : Promise.resolve(undefined)])
      .then(([cats, p]) => {
        if (!live) return;
        setCategories(cats);
        if (p) {
          const d = toDraft(p);
          setProduct(p);
          setDraft(d);
          setBaseline(JSON.stringify(toInput(d)));
        }
      })
      .catch((err: Error) => live && setLoadError(err.message));
    return () => {
      live = false;
    };
  }, [id]);

  const input = useMemo(() => toInput(draft), [draft]);
  const dirty = JSON.stringify(input) !== baseline;

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setJustSaved(false);
  };

  const categoryOptions = useMemo(() => {
    const out: { c: AdminCategory; depth: number }[] = [];
    const walk = (parentId: string | null, depth: number) =>
      (categories ?? [])
        .filter((c) => c.parentId === parentId)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .forEach((c) => {
          out.push({ c, depth });
          walk(c.id, depth + 1);
        });
    walk(null, 0);
    return out;
  }, [categories]);

  const problems = problemsOf(draft);
  const hasPhoto = draft.photos.length > 0;
  const hasPrice = draft.variants.some((v) => Number(v.price) >= 1);

  const leave = (e: React.MouseEvent) => {
    if (dirty && !window.confirm('Leave without saving? Your changes will be lost.')) e.preventDefault();
  };

  const removePhoto = (asset: MediaAsset) => {
    // An upload that was never saved can go right away; saved photos are removed when the product is saved.
    if (pending.current.delete(asset.id)) adminMediaApi.discard(asset.id).catch(() => undefined);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setShowErrors(true);
    setSaveError(undefined);
    if (problems.length) return;
    setSaving(true);
    try {
      const saved = id ? await adminProductsApi.update(id, input) : await adminProductsApi.create(input);
      pending.current.clear();
      const d = toDraft(saved);
      setProduct(saved);
      setDraft(d);
      setBaseline(JSON.stringify(toInput(d)));
      setShowErrors(false);
      setJustSaved(true);
      if (isNew) navigate(PATHS.adminProduct(saved.id), { replace: true, state: { saved: true } });
    } catch (err) {
      setSaveError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!product) return;
    if (!window.confirm(`Delete “${product.name}”? Its photos are deleted too. This can't be undone.`)) return;
    try {
      await adminProductsApi.remove(product.id);
      setBaseline(JSON.stringify(input)); // nothing left to warn about
      navigate(PATHS.adminProducts);
    } catch (err) {
      setSaveError((err as Error).message);
    }
  };

  if (loadError) return <StatusMessage tone="error" title="Couldn't load the product">{loadError}</StatusMessage>;
  if (!categories || (!isNew && !product)) return <Loader />;

  const slugPreview = draft.slug.trim() || slugify(draft.name) || 'product-name';
  const title = isNew ? 'New product' : product?.name ?? 'Product';

  return (
    <Page onSubmit={submit} noValidate aria-label={title}>
      <Bar>
        <BarTitle>
          <Link to={PATHS.adminProducts} onClick={leave}><Icon name="chevronLeft" size={16} /> Products</Link>
          <Heading level={1} variant="headlineMd">{title}</Heading>
        </BarTitle>
        <BarActions>
          {dirty ? <SaveState $tone="dirty">Unsaved changes</SaveState> : justSaved && <SaveState $tone="ok" role="status">Saved</SaveState>}
          {product?.status === 'ACTIVE' && (
            <Button type="button" variant="outlined" startIcon="external" onClick={() => window.open(PATHS.product(product.slug), '_blank')}>
              View on store
            </Button>
          )}
          <Button type="submit" disabled={saving || (!dirty && !isNew)}>{saving ? 'Saving…' : isNew ? 'Save product' : 'Save changes'}</Button>
        </BarActions>
      </Bar>

      {showErrors && problems.length > 0 && (
        <Problems role="alert">
          <strong>Before saving:</strong>
          <ul>{problems.map((p) => <li key={p}>{p}</li>)}</ul>
        </Problems>
      )}
      {saveError && <FormError role="alert">{saveError}</FormError>}

      <Columns>
        <Stack>
          <Panel aria-labelledby="p-basics">
            <PanelHead><h2 id="p-basics">Basics</h2></PanelHead>
            <Field>
              Name
              <Input
                value={draft.name}
                onChange={(e) => set('name', e.target.value)}
                maxLength={PRODUCT_LIMITS.nameMax}
                placeholder="Snake Plant Laurentii"
                aria-invalid={showErrors && draft.name.trim().length < 2}
                required
              />
            </Field>
            <Field>
              <span>Description <Hint>(plain text; a blank line starts a new paragraph)</Hint></span>
              <TextArea
                value={draft.description}
                onChange={(e) => set('description', e.target.value)}
                maxLength={PRODUCT_LIMITS.descriptionMax}
                rows={7}
                placeholder="What it is, why people love it, and how to look after it."
              />
            </Field>
          </Panel>

          <Panel aria-labelledby="p-photos">
            <PanelHead>
              <h2 id="p-photos">Photos</h2>
              <p>Up to {PRODUCT_LIMITS.maxImages}. Each photo needs a short description for screen readers and search engines.</p>
            </PanelHead>
            <PhotoManager
              photos={draft.photos}
              onChange={(photos) => set('photos', photos)}
              onUploaded={(a) => pending.current.add(a.id)}
              onRemoved={removePhoto}
              defaultAlt={draft.name}
              showErrors={showErrors}
              disabled={saving}
            />
          </Panel>

          <Panel aria-labelledby="p-prices">
            <PanelHead>
              <h2 id="p-prices">Price and stock</h2>
              <p>Original price is optional: fill it in to show the product as on sale.</p>
            </PanelHead>
            <VariantEditor
              hasOptions={draft.hasOptions}
              onHasOptionsChange={(on) => {
                setDraft((d) => ({
                  ...d,
                  hasOptions: on,
                  // The single default row needs a real name once options are on.
                  variants: on && d.variants.length === 1 && d.variants[0].name === DEFAULT_VARIANT_NAME
                    ? [{ ...d.variants[0], name: '' }]
                    : d.variants,
                }));
                setJustSaved(false);
              }}
              optionLabel={draft.optionLabel}
              onOptionLabelChange={(v) => set('optionLabel', v)}
              variants={draft.variants}
              onChange={(v) => set('variants', v)}
              showErrors={showErrors}
              disabled={saving}
            />
          </Panel>

          <Panel aria-labelledby="p-highlights">
            <PanelHead>
              <h2 id="p-highlights">Highlights</h2>
              <p>Quick facts shown next to the photos, e.g. light, watering, size, material.</p>
            </PanelHead>
            <HighlightEditor highlights={draft.highlights} onChange={(h) => set('highlights', h)} showErrors={showErrors} disabled={saving} />
          </Panel>
        </Stack>

        <Stack>
          <Panel aria-labelledby="p-status">
            <PanelHead><h2 id="p-status">Status</h2></PanelHead>
            {STATUS_CHOICES.map((s) => (
              <StatusChoice key={s.value} $checked={draft.status === s.value}>
                <input
                  type="radio"
                  name="status"
                  value={s.value}
                  checked={draft.status === s.value}
                  onChange={() => set('status', s.value)}
                  disabled={saving}
                />
                <strong>{s.label}</strong>
                <span>{s.help}</span>
              </StatusChoice>
            ))}
            <Checklist aria-label="Ready for the store">
              <li data-ok={hasPhoto}><Icon name={hasPhoto ? 'check' : 'close'} size={16} /> At least one photo</li>
              <li data-ok={hasPrice}><Icon name={hasPrice ? 'check' : 'close'} size={16} /> A price</li>
            </Checklist>
          </Panel>

          <Panel aria-labelledby="p-org">
            <PanelHead><h2 id="p-org">Organise</h2></PanelHead>
            <Field>
              Category
              <Select value={draft.categoryId} onChange={(e) => set('categoryId', e.target.value)} aria-invalid={showErrors && !draft.categoryId} required>
                <option value="">Choose a category…</option>
                {categoryOptions.map(({ c, depth }) => (
                  <option key={c.id} value={c.id}>
                    {depth ? `${'   '.repeat(depth)}↳ ` : `${c.icon} `}
                    {c.name}
                    {c.isActive ? '' : ' (hidden)'}
                  </option>
                ))}
              </Select>
            </Field>
            <Field>
              <span>Badge <Hint>(ribbon on the photo)</Hint></span>
              <Select value={draft.badge} onChange={(e) => set('badge', e.target.value as ProductBadge | '')}>
                <option value="">None</option>
                {(Object.keys(PRODUCT_BADGE_LABEL) as ProductBadge[]).map((b) => (
                  <option key={b} value={b}>{PRODUCT_BADGE_LABEL[b]}</option>
                ))}
              </Select>
            </Field>
            <Switch checked={draft.isFeatured} onChange={(v) => set('isFeatured', v)} label="Feature on the home page" />
            <Field>
              <span>Search words <Hint>(comma-separated)</Hint></span>
              <Input value={draft.tags} onChange={(e) => set('tags', e.target.value)} placeholder="air purifying, low light" />
            </Field>
          </Panel>

          <Panel aria-labelledby="p-url">
            <PanelHead>
              <h2 id="p-url">Web address</h2>
              <p>{isNew ? 'Made from the name unless you type one.' : 'Changing it breaks links people have shared.'}</p>
            </PanelHead>
            <FormRow>
              <Field>
                <span>Slug <Hint>(optional)</Hint></span>
                <Input
                  value={draft.slug}
                  onChange={(e) => set('slug', e.target.value.toLowerCase())}
                  placeholder={slugify(draft.name) || 'snake-plant'}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={140}
                />
              </Field>
            </FormRow>
            <UrlPreview>{PATHS.product(slugPreview)}</UrlPreview>
          </Panel>

          {product && (
            <Panel aria-labelledby="p-danger">
              <PanelHead>
                <h2 id="p-danger">Remove</h2>
                <p>
                  {product.hasOrders
                    ? 'This product has been ordered, so it is kept for order history. Choose Archived above to take it off the store.'
                    : 'Deletes the product and its photos for good. To hide it for now, choose Draft or Archived instead.'}
                </p>
              </PanelHead>
              {!product.hasOrders && (
                <Button type="button" variant="danger" startIcon="trash" onClick={remove} disabled={saving}>
                  Delete product
                </Button>
              )}
            </Panel>
          )}
        </Stack>
      </Columns>
    </Page>
  );
}
