import {
  AdminCategory,
  AdminHomeSection,
  cleanHomeSection,
  COMPARISON_MARK_LABEL,
  ComparisonMark,
  HOME_PRODUCT_SOURCE_LABEL,
  HOME_PRODUCT_SOURCES,
  HOME_SECTION_KINDS,
  HOME_SECTION_LIMITS as L,
  HOME_SECTION_SPECS,
  HOME_SECTION_TONE_LABEL,
  HOME_SECTION_TONES,
  homeItemImageKind,
  homeSectionProblems,
  HomeBannerLayout,
  HomeSectionInput,
  HomeSectionKind,
  homeSectionPageLabel,
  HomeSectionPage,
  HomeSectionTone,
  MediaAsset,
} from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Button, Field, FormError, FormRow, IconButton, Input, Select, Switch, TextArea } from '@/components';
import { adminCategoriesApi, adminMediaApi } from '@/services';
import { ImageSlot } from '../../../hero-slides/components/image-slot';
import { Form, FormActions, FormIntro, FormTitle, Hint, Segmented, SegmentButton } from '../../../shared/AdminUi.style';
import { Draft, DraftItem, draftOf, emptyItem, inputOf, newDraft } from './draft';
import {
  Block, BlockTitle, Cell, Cells, ColumnRow, ImageRow, ItemCard, ItemHead, KindButton, KindGrid, Problems, ToggleRow,
} from './SectionForm.style';

interface Props {
  initial?: AdminHomeSection;
  /** Where a new section goes (an edited one keeps its own page). */
  page: HomeSectionPage;
  onSubmit: (input: HomeSectionInput) => Promise<void>;
  onCancel: () => void;
}

/** Field names that read naturally for each kind. */
const TITLE_LABEL: Partial<Record<HomeSectionKind, string>> = {
  BANNERS: 'Describe the banner (read aloud to blind shoppers)',
  REVIEWS: 'Customer’s name',
  STORES: 'Store name',
  COMPARISON: 'What is compared',
  LOGOS: 'Name (read aloud to blind shoppers)',
  SPLIT: 'Describe the photo',
  FAQ: 'Question',
  STEPS: 'Step heading',
};
const TEXT_LABEL: Partial<Record<HomeSectionKind, string>> = {
  REVIEWS: 'What they said',
  STORES: 'Address',
  SPLIT: 'Paragraph (a blank line starts a new one)',
  ARTICLES: 'Short excerpt',
  FAQ: 'Answer',
  STEPS: 'What happens (optional)',
};

/** One choice per line while editing; the shared cleaner trims, dedupes and drops blank lines. */
const lines = (list?: string[]) => (list ?? []).join('\n');
const toList = (text: string) => text.split('\n');

export function SectionForm({ initial, page, onSubmit, onCancel }: Props) {
  const [draft, setDraft] = useState<Draft | undefined>(initial && draftOf(initial));
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [problems, setProblems] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  // Uploads made in this form but not saved: deleted again if the form closes without saving.
  const pending = useRef(new Set<string>());
  const saved = useRef(false);
  useEffect(
    () => () => {
      if (!saved.current) pending.current.forEach((id) => adminMediaApi.discard(id).catch(() => undefined));
    },
    [],
  );
  const dropPending = (asset?: MediaAsset) => {
    if (asset && pending.current.delete(asset.id)) adminMediaApi.discard(asset.id).catch(() => undefined);
  };

  useEffect(() => {
    if (draft?.kind === 'PRODUCTS') adminCategoriesApi.list().then(setCategories).catch(() => undefined);
  }, [draft?.kind]);

  // ── step 1: choose a kind ──
  if (!draft) {
    return (
      <Form as="div" aria-label="New section">
        <FormTitle id="section-form-title">Add a section to {page === 'HOME' ? 'the home page' : homeSectionPageLabel(page).toLowerCase()}</FormTitle>
        <FormIntro>Choose what to add. You can switch it off or move it later.</FormIntro>
        <KindGrid>
          {HOME_SECTION_KINDS.map((k) => (
            <KindButton key={k} type="button" onClick={() => setDraft(newDraft(k, page))}>
              <strong>{HOME_SECTION_SPECS[k].label}</strong>
              <span>{HOME_SECTION_SPECS[k].description}</span>
            </KindButton>
          ))}
        </KindGrid>
        <FormActions>
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        </FormActions>
      </Form>
    );
  }

  const spec = HOME_SECTION_SPECS[draft.kind];
  const imageKind = homeItemImageKind(draft.kind, draft.config);
  const columns = draft.config.columns ?? [];
  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
  const setConfig = (patch: Partial<Draft['config']>) => set({ config: { ...draft.config, ...patch } });
  const setItem = (k: number, patch: Partial<DraftItem>) => set({ items: draft.items.map((i, n) => (n === k ? { ...i, ...patch } : i)) });
  const has = (f: string) => (spec.itemFields as string[]).includes(f);

  const upload = (k: number, field: 'image' | 'mobileImage', asset: MediaAsset) => {
    dropPending(draft.items[k][field]);
    pending.current.add(asset.id);
    setItem(k, { [field]: asset });
  };

  const moveItem = (k: number, d: -1 | 1) => {
    const items = [...draft.items];
    [items[k], items[k + d]] = [items[k + d], items[k]];
    set({ items });
  };
  const removeItem = (k: number) => {
    dropPending(draft.items[k].image);
    dropPending(draft.items[k].mobileImage);
    set({ items: draft.items.filter((_, n) => n !== k) });
  };

  /** Switching banner layout changes the picture shape, so pictures start again. */
  const setLayout = (layout: HomeBannerLayout) => {
    if (layout === draft.config.layout) return;
    draft.items.forEach((i) => { dropPending(i.image); dropPending(i.mobileImage); });
    set({ config: { ...draft.config, layout }, items: Array.from({ length: layout === 'WIDE' ? 1 : 2 }, () => emptyItem()) });
  };

  const setColumns = (next: string[]) => {
    set({
      config: { ...draft.config, columns: next },
      items: draft.items.map((i) => ({
        ...i,
        cells: next.map((_, k) => i.cells[k] ?? { mark: 'NO' as ComparisonMark }),
      })),
    });
  };
  const removeColumn = (k: number) => {
    set({
      config: { ...draft.config, columns: columns.filter((_, n) => n !== k) },
      items: draft.items.map((i) => ({ ...i, cells: i.cells.filter((_, n) => n !== k) })),
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const input = inputOf(draft);
    const found = homeSectionProblems(cleanHomeSection(input));
    setProblems(found);
    if (found.length) return;
    setSaving(true);
    setError(undefined);
    try {
      await onSubmit(input);
      saved.current = true;
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  const verb = initial ? 'Edit' : 'New';
  const button = (
    <FormRow>
      <Field>
        <span>Button words {draft.kind === 'SPLIT' && <Hint>(optional)</Hint>}</span>
        <Input value={draft.config.buttonLabel ?? ''} maxLength={L.linkLabelMax} placeholder="Chat with us"
          onChange={(e) => setConfig({ buttonLabel: e.target.value })} />
      </Field>
      <Field>
        Button link
        <Input value={draft.config.buttonUrl ?? ''} maxLength={L.linkMax} placeholder="/shop or https://wa.me/91…"
          onChange={(e) => setConfig({ buttonUrl: e.target.value })} />
      </Field>
    </FormRow>
  );

  return (
    <Form onSubmit={handleSubmit} aria-label={`${verb} ${spec.label}`} noValidate>
      <FormTitle id="section-form-title">{verb} {spec.label.toLowerCase()}</FormTitle>
      <FormIntro>{spec.description}</FormIntro>

      <FormRow>
        <Field>
          <span>Heading {!spec.titleRequired && <Hint>(optional)</Hint>}</span>
          <Input value={draft.title} maxLength={L.titleMax} onChange={(e) => set({ title: e.target.value })} />
        </Field>
        <Field>
          <span>{draft.kind === 'SPLIT' ? 'Small line above the heading' : 'Line under the heading'} <Hint>(optional)</Hint></span>
          <Input value={draft.subtitle} maxLength={L.subtitleMax} onChange={(e) => set({ subtitle: e.target.value })} />
        </Field>
        <Field>
          Background
          <Select value={draft.tone} onChange={(e) => set({ tone: e.target.value as HomeSectionTone })}>
            {HOME_SECTION_TONES.map((t) => <option key={t} value={t}>{HOME_SECTION_TONE_LABEL[t]}</option>)}
          </Select>
        </Field>
      </FormRow>

      {draft.kind === 'PRODUCTS' && (
        <FormRow>
          <Field>
            Which products
            <Select value={draft.config.source} onChange={(e) => setConfig({ source: e.target.value as Draft['config']['source'] })}>
              {HOME_PRODUCT_SOURCES.map((s) => <option key={s} value={s}>{HOME_PRODUCT_SOURCE_LABEL[s]}</option>)}
            </Select>
          </Field>
          {draft.config.source === 'CATEGORY' && (
            <Field>
              Category
              <Select value={draft.config.categoryId ?? ''} onChange={(e) => setConfig({ categoryId: e.target.value || undefined })}>
                <option value="">Choose…</option>
                {categories.filter((c) => !c.parentId).flatMap((top) => [top, ...categories.filter((c) => c.parentId === top.id)]).map((c) => (
                  <option key={c.id} value={c.id}>{c.parentId ? `— ${c.name}` : c.name}{c.isActive ? '' : ' (hidden)'}</option>
                ))}
              </Select>
            </Field>
          )}
          <Field>
            How many
            <Input type="number" min={L.productsMin} max={L.productsMax} value={draft.config.limit ?? 8}
              onChange={(e) => setConfig({ limit: Number(e.target.value) })} />
          </Field>
        </FormRow>
      )}

      {draft.kind === 'BANNERS' && (
        <Block>
          <BlockTitle>Layout</BlockTitle>
          <Segmented role="group" aria-label="Banner layout">
            <SegmentButton type="button" aria-pressed={draft.config.layout === 'TILES'} onClick={() => setLayout('TILES')}>2–3 tiles side by side</SegmentButton>
            <SegmentButton type="button" aria-pressed={draft.config.layout === 'WIDE'} onClick={() => setLayout('WIDE')}>One wide banner</SegmentButton>
          </Segmented>
          <Hint>Put the banner’s words into the picture itself. Tiles stack on phones.</Hint>
        </Block>
      )}

      {draft.kind === 'SPLIT' && (
        <>
          <Block>
            <BlockTitle>Photo side</BlockTitle>
            <Segmented role="group" aria-label="Photo side">
              <SegmentButton type="button" aria-pressed={draft.config.imageSide !== 'RIGHT'} onClick={() => setConfig({ imageSide: 'LEFT' })}>Left</SegmentButton>
              <SegmentButton type="button" aria-pressed={draft.config.imageSide === 'RIGHT'} onClick={() => setConfig({ imageSide: 'RIGHT' })}>Right</SegmentButton>
            </Segmented>
          </Block>
          {button}
        </>
      )}

      {draft.kind === 'HELP' && button}

      {draft.kind === 'CALLBACK' && (
        <Block>
          <BlockTitle>Form choices</BlockTitle>
          <Hint>Shoppers pick one city and one service. Only list what you really offer: requests arrive in Enquiries.</Hint>
          <FormRow>
            <Field>
              <span>Cities you serve <Hint>(one per line, up to {L.citiesMax})</Hint></span>
              <TextArea rows={6} value={lines(draft.config.cities)} placeholder={'Hyderabad\nBengaluru'}
                onChange={(e) => setConfig({ cities: toList(e.target.value) })} />
            </Field>
            <Field>
              <span>Services <Hint>(one per line, up to {L.servicesMax})</Hint></span>
              <TextArea rows={6} value={lines(draft.config.services)} placeholder={'Balcony garden setup\nPlant care visit'}
                onChange={(e) => setConfig({ services: toList(e.target.value) })} />
            </Field>
          </FormRow>
          <Field>
            <span>Button words <Hint>(optional)</Hint></span>
            <Input value={draft.config.buttonLabel ?? ''} maxLength={L.linkLabelMax} placeholder="Request a call back"
              onChange={(e) => setConfig({ buttonLabel: e.target.value })} />
          </Field>
        </Block>
      )}

      {draft.kind === 'COMPARISON' && (
        <Block>
          <BlockTitle>Columns <Hint>(the first one is your shop and is highlighted)</Hint></BlockTitle>
          {columns.map((c, k) => (
            <ColumnRow key={k}>
              <Input value={c} maxLength={L.columnMax} aria-label={`Column ${k + 1} heading`} placeholder={k === 0 ? 'EcoTrivia' : 'Local nursery'}
                onChange={(e) => setColumns(columns.map((x, n) => (n === k ? e.target.value : x)))} />
              <IconButton icon="trash" aria-label={`Remove column ${k + 1}`} disabled={columns.length <= L.columnsMin} onClick={() => removeColumn(k)} />
            </ColumnRow>
          ))}
          <Button variant="outlined" size="sm" startIcon="plus" disabled={columns.length >= L.columnsMax} onClick={() => setColumns([...columns, ''])}>
            Add column
          </Button>
        </Block>
      )}

      {spec.maxItems > 0 && (
        <Block>
          <BlockTitle>
            {spec.itemLabel}s <Hint>({spec.minItems === spec.maxItems ? spec.minItems : `${spec.minItems}–${draft.kind === 'BANNERS' && draft.config.layout === 'WIDE' ? 1 : spec.maxItems}`})</Hint>
          </BlockTitle>
          {draft.items.map((item, k) => (
            <ItemCard key={item.key} aria-label={`${spec.itemLabel} ${k + 1}`}>
              <ItemHead>
                <strong>{spec.itemLabel} {k + 1}</strong>
                {spec.maxItems > 1 && (
                  <span>
                    <IconButton icon="chevronUp" size="sm" aria-label={`Move ${spec.itemLabel} ${k + 1} up`} disabled={k === 0} onClick={() => moveItem(k, -1)} />
                    <IconButton icon="chevronDown" size="sm" aria-label={`Move ${spec.itemLabel} ${k + 1} down`} disabled={k === draft.items.length - 1} onClick={() => moveItem(k, 1)} />
                    <IconButton icon="trash" size="sm" aria-label={`Remove ${spec.itemLabel} ${k + 1}`} onClick={() => removeItem(k)} />
                  </span>
                )}
              </ItemHead>

              {has('image') && imageKind && (
                <ImageRow $wide={imageKind === 'hero-desktop'}>
                  <ImageSlot kind={imageKind} value={item.image} onUploaded={(a) => upload(k, 'image', a)} disabled={saving} />
                  {imageKind === 'hero-desktop' && (
                    <ImageSlot kind="hero-mobile" value={item.mobileImage} onUploaded={(a) => upload(k, 'mobileImage', a)} disabled={saving} />
                  )}
                </ImageRow>
              )}
              {imageKind === 'hero-desktop' && <Hint>The phone picture is optional; without it phones show the wide one.</Hint>}

              <FormRow>
                {has('title') && (
                  <Field>
                    {TITLE_LABEL[draft.kind] ?? 'Heading'}
                    <Input value={item.title} maxLength={L.itemTitleMax} onChange={(e) => setItem(k, { title: e.target.value })} />
                  </Field>
                )}
                {has('city') && (
                  <Field>
                    City
                    <Input value={item.city} maxLength={L.cityMax} onChange={(e) => setItem(k, { city: e.target.value })} />
                  </Field>
                )}
                {has('rating') && (
                  <Field>
                    Stars
                    <Select value={item.rating} onChange={(e) => setItem(k, { rating: e.target.value })}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
                    </Select>
                  </Field>
                )}
              </FormRow>

              {has('text') && (
                <Field>
                  {TEXT_LABEL[draft.kind] ?? 'Text'}
                  <TextArea value={item.text} maxLength={L.itemTextMax} rows={draft.kind === 'SPLIT' ? 6 : 3}
                    onChange={(e) => setItem(k, { text: e.target.value })} />
                </Field>
              )}

              {(has('linkUrl') || has('linkLabel')) && (
                <FormRow>
                  {has('linkUrl') && (
                    <Field>
                      <span>{draft.kind === 'STORES' ? 'Map link' : 'Opens'} {!spec.itemRequired.includes('linkUrl') && <Hint>(optional)</Hint>}</span>
                      <Input value={item.linkUrl} maxLength={L.linkMax}
                        placeholder={draft.kind === 'STORES' ? 'https://maps.google.com/…' : '/shop?category=… or https://…'}
                        onChange={(e) => setItem(k, { linkUrl: e.target.value })} />
                    </Field>
                  )}
                  {has('linkLabel') && (
                    <Field>
                      <span>Button words <Hint>(optional)</Hint></span>
                      <Input value={item.linkLabel} maxLength={L.linkLabelMax} placeholder="Shop now"
                        onChange={(e) => setItem(k, { linkLabel: e.target.value })} />
                    </Field>
                  )}
                </FormRow>
              )}

              {has('cells') && (
                <Cells>
                  {columns.map((col, c) => (
                    <Cell key={c}>
                      <span>{col || `Column ${c + 1}`}</span>
                      <Select value={item.cells[c]?.mark ?? 'NO'} aria-label={`${col || `Column ${c + 1}`}: mark`}
                        onChange={(e) => setItem(k, { cells: item.cells.map((x, n) => (n === c ? { ...x, mark: e.target.value as ComparisonMark } : x)) })}>
                        {(Object.keys(COMPARISON_MARK_LABEL) as ComparisonMark[]).map((m) => <option key={m} value={m}>{COMPARISON_MARK_LABEL[m]}</option>)}
                      </Select>
                      <Input value={item.cells[c]?.note ?? ''} maxLength={L.noteMax} placeholder="Short note (optional)" aria-label={`${col || `Column ${c + 1}`}: note`}
                        onChange={(e) => setItem(k, { cells: item.cells.map((x, n) => (n === c ? { ...x, note: e.target.value } : x)) })} />
                    </Cell>
                  ))}
                </Cells>
              )}
            </ItemCard>
          ))}
          {draft.items.length < (draft.kind === 'BANNERS' ? (draft.config.layout === 'WIDE' ? 1 : 3) : spec.maxItems) && (
            <Button variant="outlined" size="sm" startIcon="plus" onClick={() => set({ items: [...draft.items, emptyItem(columns.length)] })}>
              Add {spec.itemLabel?.toLowerCase()}
            </Button>
          )}
        </Block>
      )}

      <ToggleRow>
        <Switch checked={draft.isActive} onChange={(isActive) => set({ isActive })} aria-label="Show on the page" />
        <span>Show on the page</span>
      </ToggleRow>

      {problems.length > 0 && (
        <Problems role="alert">
          <strong>Before saving:</strong>
          <ul>{problems.map((p) => <li key={p}>{p}</li>)}</ul>
        </Problems>
      )}
      {error && <FormError role="alert">{error}</FormError>}

      <FormActions>
        <Button variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Saving…' : initial ? 'Save section' : 'Add section'}</Button>
      </FormActions>
    </Form>
  );
}
