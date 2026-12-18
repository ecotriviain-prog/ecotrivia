import {
  AdminBundleItem,
  AdminCategory,
  AdminSizeGuide,
  AdminProduct,
  cleanAttributes,
  COMMON_FIELDS,
  effectiveProductType,
  fieldsFor,
  optionProblems,
  MediaAsset,
  PRODUCT_BADGE_LABEL,
  PRODUCT_LIMITS,
  PRODUCT_SEARCH_TITLE_MAX,
  PRODUCT_TAGLINE_MAX_LENGTH,
  PRODUCT_TYPE_SPECS,
  PRODUCT_TYPES,
  ProductBadge,
  ProductInput,
  ProductStatus,
  ProductType,
  productSearchName,
  slugify,
} from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button, Field, FormError, FormRow, Heading, Icon, Input, Loader, Select, StatusMessage, Switch, TextArea } from '@/components';
import { PATHS } from '@/router/paths';
import { adminCategoriesApi, adminMediaApi, adminProductsApi, adminSizeGuidesApi } from '@/services';
import { Hint } from '../shared/AdminUi.style';
import { BundleEditor } from './components/bundle-editor';
import { AttributeDrafts, AttributeFields, fromAttributeDrafts, toAttributeDrafts } from './components/attribute-fields';
import { FaqDraft, FaqEditor, faqProblem, newFaqDraft } from './components/faq-editor';
import { newStoryDraft, StoryDraft, StoryEditor, storyProblem } from './components/story-editor';
import { BulkDraft, BulkEditor, fromBulkDraft, toBulkDraft } from './components/bulk-editor';
import { HighlightDraft, HighlightEditor, newHighlightDraft } from './components/highlight-editor';
import { PhotoDraft, PhotoManager } from './components/photo-manager';
import { ExtraCategories } from './components/extra-categories';
import {
  emptyPricing,
  PricingDraft,
  toPricingDraft,
  toPricingInput,
  VariantEditor,
  variantProblems,
} from './components/variant-editor';
import {
  Bar, BarActions, BarTitle, Checklist, Columns, Page, Panel, PanelHead, Problems, SaveState, ShopperNote, SizeGuidePick, Stack, StatusChoice, UrlPreview,
} from './ProductEditPage.style';

const STATUS_CHOICES: { value: ProductStatus; label: string; help: string }[] = [
  { value: 'DRAFT', label: 'Draft (hidden)', help: 'Shoppers can’t see it. Use this while you’re still adding photos, prices and stock.' },
  { value: 'ACTIVE', label: 'On the store (live)', help: 'Shoppers can see it. They can buy any option that has stock; the rest show “Sold out”.' },
  { value: 'ARCHIVED', label: 'Archived (retired)', help: 'Shoppers can’t see it any more, but past orders still show it. Use this instead of deleting.' },
];

interface Draft {
  name: string;
  /** '' until a category (or, for a mixed category, the admin) decides it. */
  type: ProductType | '';
  tagline: string;
  /** Hand-written Google title ('' = made from the name and the category's search phrase). */
  searchTitle: string;
  attrs: AttributeDrafts;
  faqs: FaqDraft[];
  /** "More about" article blocks. */
  story: StoryDraft[];
  /** Corporate gifting: quantity bands and perks (off = ordinary product). */
  bulk: BulkDraft;
  /** Bundles only. */
  bundleItems: AdminBundleItem[];
  /** Frequently bought together: offered beside this product, one exact option each. */
  companions: AdminBundleItem[];
  slug: string;
  description: string;
  status: ProductStatus;
  badge: ProductBadge | '';
  categoryId: string;
  /** "Also show in": extra categories (e.g. Gifting). */
  extraCategoryIds: string[];
  /** Options (Size × Colour …) and one price row per combination. */
  pricing: PricingDraft;
  photos: PhotoDraft[];
  highlights: HighlightDraft[];
  tags: string;
  isFeatured: boolean;
  /** '' = none. */
  sizeGuideId: string;
}

const emptyDraft = (): Draft => ({
  name: '',
  type: '',
  tagline: '',
  searchTitle: '',
  attrs: {},
  faqs: [],
  story: [],
  bulk: toBulkDraft(),
  bundleItems: [],
  companions: [],
  slug: '',
  description: '',
  status: 'DRAFT',
  badge: '',
  categoryId: '',
  extraCategoryIds: [],
  pricing: emptyPricing(),
  photos: [],
  highlights: [],
  tags: '',
  isFeatured: false,
  sizeGuideId: '',
});

const toDraft = (p: AdminProduct): Draft => {
  return {
    name: p.name,
    type: p.type,
    tagline: p.tagline ?? '',
    searchTitle: p.searchTitle,
    attrs: toAttributeDrafts(fieldsFor(p.type), p.attributes),
    faqs: p.faqs.map((f) => newFaqDraft(f.question, f.answer)),
    story: (p.story ?? []).map((b) => newStoryDraft(b.heading, b.text)),
    bulk: toBulkDraft(p.bulkPricing),
    bundleItems: p.bundleItems,
    companions: p.companions ?? [],
    slug: p.slug,
    description: p.description,
    status: p.status,
    badge: p.badge ?? '',
    categoryId: p.categoryId,
    extraCategoryIds: p.extraCategoryIds ?? [],
    pricing: toPricingDraft(p.options, p.variants),
    photos: p.photos.map((ph) => ({ image: ph.image, alt: ph.alt })),
    highlights: p.highlights.map((h) => newHighlightDraft(h.label, h.value)),
    tags: p.tags.join(', '),
    isFeatured: p.isFeatured,
    sizeGuideId: p.sizeGuideId ?? '',
  };
};

/** The details checked against the type's spec: tidied values plus any problems. */
const checkedAttributes = (d: Draft) =>
  d.type ? cleanAttributes(d.type, fromAttributeDrafts(fieldsFor(d.type), d.attrs)) : { value: {}, errors: {} };

const toInput = (d: Draft): ProductInput => ({
  name: d.name.trim(),
  type: d.type as ProductType, // problemsOf stops a save without one
  tagline: d.tagline.trim() || null,
  searchTitle: d.searchTitle.trim(),
  attributes: checkedAttributes(d).value,
  story: d.story
    .map((b) => ({ heading: b.heading.trim(), text: b.text.trim() }))
    .filter((b) => b.heading || b.text),
  faqs: d.faqs
    .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
    .filter((f) => f.question || f.answer),
  bulkPricing: fromBulkDraft(d.bulk).value,
  bundleItems: d.type === 'BUNDLE' ? d.bundleItems.map((b) => ({ productId: b.productId, variantId: b.variantId, quantity: b.quantity })) : [],
  companions: d.companions.map((c) => ({ productId: c.productId, variantId: c.variantId })),
  slug: d.slug.trim() || undefined,
  description: d.description.trim(),
  status: d.status,
  badge: d.badge || null,
  categoryId: d.categoryId,
  extraCategoryIds: d.extraCategoryIds.filter((id) => id !== d.categoryId),
  ...toPricingInput(d.pricing, d.photos.map((p) => p.image.id)),
  photos: d.photos.map((p) => ({ imageId: p.image.id, alt: p.alt.trim() })),
  highlights: d.highlights
    .map((h) => ({ label: h.label.trim(), value: h.value.trim() }))
    .filter((h) => h.label || h.value),
  tags: d.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean),
  isFeatured: d.isFeatured,
  sizeGuideId: d.sizeGuideId || null,
});

/** Lowest price typed in, for the bulk bands' per-unit prices. */
const cheapestPrice = (p: PricingDraft) => {
  const prices = p.variants.map((v) => Number(v.price)).filter((n) => n > 0);
  return prices.length ? Math.min(...prices) : undefined;
};

/** Everything that would stop a save, in reading order. */
function problemsOf(d: Draft): string[] {
  const out: string[] = [];
  if (d.name.trim().length < 2) out.push('Give the product a name.');
  if (!d.categoryId) out.push('Choose a category.');
  else if (!d.type) out.push('Choose what kind of product this is.');
  if (d.type && Object.keys(checkedAttributes(d).errors).length) out.push(`Fix the marked boxes in ${PRODUCT_TYPE_SPECS[d.type].detailsTitle.toLowerCase()}.`);
  if (d.faqs.some((f) => faqProblem(f))) out.push('Each question needs an answer (or remove it).');
  if (d.story.some((b) => storyProblem(b))) out.push('Each article block needs a heading and some text (or remove it).');
  const bulkError = fromBulkDraft(d.bulk).error;
  if (bulkError) out.push(`Bulk pricing: ${bulkError}`);
  if (d.type === 'BUNDLE') {
    if (d.bundleItems.some((b) => !Number.isInteger(b.quantity) || b.quantity < 1 || b.quantity > PRODUCT_LIMITS.maxBundleQuantity)) {
      out.push(`Each bundle item needs a quantity from 1 to ${PRODUCT_LIMITS.maxBundleQuantity}.`);
    }
    if (d.status === 'ACTIVE' && !d.bundleItems.length) out.push('Add the products in this bundle before putting it on the store.');
  }
  if (d.companions.some((c) => !c.variantId && c.variants.length > 1)) out.push('Choose an option for each product in “Frequently bought together”.');
  const pricing = toPricingInput(d.pricing, []);
  out.push(...optionProblems(pricing.options, pricing.variants.map((v) => v.options)).map((p) => `${p}.`));
  if (!d.pricing.variants.length) out.push('Sell at least one variant.');
  if (d.pricing.variants.length > PRODUCT_LIMITS.maxVariants) out.push(`At most ${PRODUCT_LIMITS.maxVariants} variants.`);
  if (d.pricing.variants.some((v) => Object.keys(variantProblems(v)).length)) out.push('Fix the marked prices / stock boxes.');
  if (d.photos.some((p) => p.alt.trim().length < PRODUCT_LIMITS.altMin)) out.push('Describe every photo in a few words (at least 3 characters).');
  if (d.highlights.some((h) => !!h.label.trim() !== !!h.value.trim())) out.push('Fill in both sides of each extra spec, or remove it.');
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
  const [sizeGuides, setSizeGuides] = useState<AdminSizeGuide[]>();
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
    adminSizeGuidesApi.list().then(setSizeGuides, () => setSizeGuides([]));
  }, []);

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

  /** The type a category gives its products; undefined = mixed category, the admin picks. */
  const typeOf = (categoryId: string) => effectiveProductType(categoryId, categories ?? []);
  const categoryType = draft.categoryId ? typeOf(draft.categoryId) : undefined;
  /** Search words from the category, or the nearest one above with some (as the store uses them). */
  const searchPhrase = useMemo(() => {
    const byId = new Map((categories ?? []).map((c) => [c.id, c]));
    for (let c = byId.get(draft.categoryId); c; c = c.parentId ? byId.get(c.parentId) : undefined) {
      if (c.searchPhrase.trim()) return c.searchPhrase.trim();
    }
    return '';
  }, [categories, draft.categoryId]);

  /** Switch type, asking first if that throws away details already filled in. */
  const switchType = (next: ProductType | '', patch: Partial<Draft>) => {
    const typeKeys = draft.type ? PRODUCT_TYPE_SPECS[draft.type].fields.map((f) => f.key) : [];
    const filled = typeKeys.some((k) => {
      const v = draft.attrs[k];
      return typeof v === 'string' ? v.trim() : v && (v.min.trim() || v.max.trim());
    });
    if (draft.type && next !== draft.type && filled) {
      const ok = window.confirm(
        `${next ? `This makes it a ${PRODUCT_TYPE_SPECS[next].label.toLowerCase()} product. ` : ''}` +
          `The ${PRODUCT_TYPE_SPECS[draft.type].detailsTitle.toLowerCase()} you filled in will be cleared. Continue?`,
      );
      if (!ok) return;
    }
    const keepCommon = Object.fromEntries(Object.entries(draft.attrs).filter(([k]) => COMMON_FIELDS.some((f) => f.key === k)));
    setDraft((d) => ({ ...d, ...patch, type: next, attrs: next === d.type ? d.attrs : keepCommon }));
    setJustSaved(false);
  };
  // A mixed category keeps whatever type was already chosen.
  const changeCategory = (categoryId: string) => switchType(typeOf(categoryId) ?? (categoryId ? draft.type : ''), { categoryId });
  const setAttr = (key: string, value: AttributeDrafts[string]) => set('attrs', { ...draft.attrs, [key]: value });

  const attrErrors = checkedAttributes(draft).errors;
  const spec = draft.type ? PRODUCT_TYPE_SPECS[draft.type] : undefined;
  const problems = problemsOf(draft);
  const hasPhoto = draft.photos.length > 0;
  const hasPrice = draft.pricing.variants.some((v) => Number(v.price) >= 1);
  const optionCount = draft.pricing.variants.length;
  const stocked = draft.pricing.variants.filter((v) => Number(v.stock) > 0).length;
  /** Jumps to the stock boxes: the "set many at once" Stock box when there are options, else the only one. */
  const goToStock = () => {
    const box = document.getElementById('bulk-stock') ?? document.querySelector<HTMLInputElement>('[aria-label^="Stock"]');
    (box ?? document.getElementById('p-prices'))?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => box?.focus({ preventScroll: true }), 500);
  };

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
            <PanelHead>
              <h2 id="p-basics">Basics</h2>
              <p>Start with the category: it decides which details the form asks for.</p>
            </PanelHead>
            <FormRow>
              <Field>
                Category
                <Select value={draft.categoryId} onChange={(e) => changeCategory(e.target.value)} aria-invalid={showErrors && !draft.categoryId} required>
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
                <span>Kind of product {categoryType && <Hint>(set by the category)</Hint>}</span>
                <Select
                  value={draft.type}
                  onChange={(e) => switchType(e.target.value as ProductType | '', {})}
                  disabled={!draft.categoryId || !!categoryType}
                  aria-invalid={showErrors && !!draft.categoryId && !draft.type}
                >
                  <option value="">{draft.categoryId ? 'Choose…' : 'Choose a category first'}</option>
                  {PRODUCT_TYPES.map((t) => <option key={t} value={t}>{PRODUCT_TYPE_SPECS[t].label}</option>)}
                </Select>
              </Field>
            </FormRow>
            <ExtraCategories
              options={categoryOptions}
              mainId={draft.categoryId}
              value={draft.extraCategoryIds}
              onChange={(ids) => set('extraCategoryIds', ids)}
            />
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
              <span>Tagline <Hint>(optional · one line under the name, e.g. “Thrives on neglect”)</Hint></span>
              <Input value={draft.tagline} onChange={(e) => set('tagline', e.target.value)} maxLength={PRODUCT_TAGLINE_MAX_LENGTH} />
            </Field>
            <Field>
              <span>Google title <Hint>(optional · the words people search for, e.g. “Snake Plant (Sansevieria) – Air Purifying Indoor Plant”)</Hint></span>
              <Input
                value={draft.searchTitle}
                onChange={(e) => set('searchTitle', e.target.value)}
                maxLength={PRODUCT_SEARCH_TITLE_MAX}
                placeholder={productSearchName({ name: draft.name.trim() || 'Product name', searchPhrase })}
              />
              <Hint>
                {draft.searchTitle.trim()
                  ? `Google shows about 60 characters: ${draft.searchTitle.trim().length} used. The price is added after it.`
                  : searchPhrase
                    ? `Left empty, Google sees the name with “${searchPhrase}” from the category's search phrase, and the price.`
                    : 'Left empty, Google sees the name and the price. Give the category a search phrase to add search words to all its products.'}
              </Hint>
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
              <h2 id="p-prices">Options, price and stock</h2>
              <p>
                <strong>Price</strong> is what shoppers pay. <strong>Original</strong> (optional) is the old price, shown crossed out for a sale.
                {' '}<strong>Stock</strong> is how many you can sell: at 0 that option shows “Sold out”, and each order takes it down automatically.
                {' '}Options like Planter or Colour make one row per combination.
              </p>
            </PanelHead>
            <VariantEditor
              value={draft.pricing}
              onChange={(v) => set('pricing', v)}
              photos={draft.photos.map((ph) => ({ id: ph.image.id, alt: ph.alt.trim() }))}
              showErrors={showErrors}
              disabled={saving}
            />
            <Field>
              <span>Size guide <Hint>(optional · a “Size guide” link on the product page opens it)</Hint></span>
              <SizeGuidePick>
                <Select value={draft.sizeGuideId} onChange={(e) => set('sizeGuideId', e.target.value)} disabled={saving || !sizeGuides}>
                  <option value="">None</option>
                  {sizeGuides?.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </Select>
                <Button type="button" variant="ghost" size="sm" endIcon="external" onClick={() => window.open(PATHS.adminSizeGuides, '_blank')}>
                  Manage size guides
                </Button>
              </SizeGuidePick>
            </Field>
          </Panel>

          {spec ? (
            <>
              {draft.type === 'BUNDLE' && (
                <Panel aria-labelledby="p-bundle">
                  <PanelHead>
                    <h2 id="p-bundle">What's included</h2>
                    <p>Pick the products in this bundle from your shop. The product page lists them with their photos and links, and shows the saving when the bundle costs less than buying them separately.</p>
                  </PanelHead>
                  <BundleEditor items={draft.bundleItems} onChange={(b) => set('bundleItems', b)} selfId={product?.id} showErrors={showErrors} disabled={saving} />
                </Panel>
              )}

              <Panel aria-labelledby="p-bulk">
                <PanelHead>
                  <h2 id="p-bulk">Bulk &amp; corporate orders</h2>
                  <p>For corporate gifts. When on, the page shows your quantity bands and takes quote and call-back requests instead of Add to cart. Requests arrive in Enquiries.</p>
                </PanelHead>
                <BulkEditor
                  draft={draft.bulk}
                  onChange={(b) => set('bulk', b)}
                  price={cheapestPrice(draft.pricing)}
                  showErrors={showErrors}
                  disabled={saving}
                />
              </Panel>

              <Panel aria-labelledby="p-companions">
                <PanelHead>
                  <h2 id="p-companions">Frequently bought together</h2>
                  <p>Up to {PRODUCT_LIMITS.maxCompanions} products to offer beside this one, such as a pot or soil for a plant. Shoppers tick the ones they want and add them in one go, at their usual prices. Products not on the store are left off.</p>
                </PanelHead>
                <BundleEditor mode="companions" items={draft.companions} onChange={(c) => set('companions', c)} selfId={product?.id} showErrors={showErrors} disabled={saving} />
              </Panel>

              <Panel aria-labelledby="p-details">
                <PanelHead>
                  <h2 id="p-details">{spec.detailsTitle}</h2>
                  <p>Fill in what you know; empty boxes are simply left off the page.</p>
                </PanelHead>
                <AttributeFields
                  fields={spec.fields}
                  values={draft.attrs}
                  onChange={setAttr}
                  errors={attrErrors}
                  showErrors={showErrors}
                  disabled={saving}
                />
              </Panel>

              <Panel aria-labelledby="p-common">
                <PanelHead>
                  <h2 id="p-common">Selling points and label</h2>
                  <p>Asked for every product, whatever its kind.</p>
                </PanelHead>
                <AttributeFields
                  fields={COMMON_FIELDS}
                  values={draft.attrs}
                  onChange={setAttr}
                  errors={attrErrors}
                  showErrors={showErrors}
                  disabled={saving}
                  groups={[
                    { show: 'note', title: 'Note under the name', note: 'Optional. One short line with an ⓘ under the product name, e.g. what the photos show.' },
                    { show: 'section', title: 'Why you will love it', note: 'Short reasons to buy, one per line. Shown under the description.' },
                    { show: 'spec', title: 'Label information', note: 'Listed at the end of the specifications table.' },
                  ]}
                />
              </Panel>

              <Panel aria-labelledby="p-highlights">
                <PanelHead>
                  <h2 id="p-highlights">Extra specs</h2>
                  <p>Anything not asked above, as label and value rows in the specifications table.</p>
                </PanelHead>
                <HighlightEditor highlights={draft.highlights} onChange={(h) => set('highlights', h)} showErrors={showErrors} disabled={saving} />
              </Panel>

              <Panel aria-labelledby="p-faq">
                <PanelHead>
                  <h2 id="p-faq">Questions and answers</h2>
                  <p>Optional. The questions shoppers ask most, at the bottom of the page.</p>
                </PanelHead>
                <FaqEditor faqs={draft.faqs} onChange={(f) => set('faqs', f)} showErrors={showErrors} disabled={saving} />
              </Panel>

              <Panel aria-labelledby="p-story">
                <PanelHead>
                  <h2 id="p-story">More about this product</h2>
                  <p>Optional. A longer read near the bottom of the page: benefits, how it compares, tips for choosing. Each block is a heading and a few paragraphs.</p>
                </PanelHead>
                <StoryEditor blocks={draft.story} onChange={(b) => set('story', b)} showErrors={showErrors} disabled={saving} />
              </Panel>
            </>
          ) : (
            <Panel aria-label="Product details">
              <PanelHead>
                <h2>Product details</h2>
                <p>{draft.categoryId ? 'Choose the kind of product above' : 'Choose a category above'} to see the details to fill in: care for plants, sowing for seeds, size and material for pots, and so on.</p>
              </PanelHead>
            </Panel>
          )}
        </Stack>

        <Stack>
          <Panel aria-labelledby="p-status">
            <PanelHead>
              <h2 id="p-status">Status</h2>
              <p>Who can see this product. Whether shoppers can <em>buy</em> it depends on stock (below).</p>
            </PanelHead>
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
            <Checklist aria-label="Ready to sell">
              <li data-ok={hasPhoto}><Icon name={hasPhoto ? 'check' : 'close'} size={16} /> At least one photo</li>
              <li data-ok={hasPrice}><Icon name={hasPrice ? 'check' : 'close'} size={16} /> A price</li>
              <li data-ok={stocked > 0}>
                <Icon name={stocked > 0 ? 'check' : 'close'} size={16} />
                {optionCount > 1 ? `Stock: ${stocked} of ${optionCount} options can be bought` : stocked > 0 ? 'In stock' : 'Stock is 0'}
              </li>
            </Checklist>
            {stocked === 0 && optionCount > 0 && (
              <ShopperNote role="status">
                <strong>Shoppers see “Sold out”.</strong>
                {draft.status === 'ACTIVE'
                  ? ` ${optionCount > 1 ? `All ${optionCount} options have` : 'It has'} stock 0, so nobody can buy it. Enter how many you have, then save.`
                  : ' Enter how many you have before putting it on the store.'}
                <Button type="button" variant="outlined" size="sm" onClick={goToStock}>Set stock</Button>
              </ShopperNote>
            )}
          </Panel>

          <Panel aria-labelledby="p-org">
            <PanelHead><h2 id="p-org">Organise</h2></PanelHead>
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
                  {product.inBundles.length
                    ? `This product is in the bundle ${product.inBundles.map((b) => `“${b.name}”`).join(', ')}, so it can't be deleted. Take it out of the bundle first, or choose Archived above.`
                    : product.hasOrders
                    ? 'This product has been ordered, so it is kept for order history. Choose Archived above to take it off the store.'
                    : 'Deletes the product and its photos for good. To hide it for now, choose Draft or Archived instead.'}
                </p>
              </PanelHead>
              {!product.hasOrders && !product.inBundles.length && (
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
