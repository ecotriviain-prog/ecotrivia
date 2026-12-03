import { AdminCategory, AdminMenuItem, MENU_LABEL_MAX_LENGTH, MenuItemInput } from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { Button, Field, FormError, FormRow, Input, Select, Switch } from '@/components';
import { Form, FormActions, FormIntro, FormTitle, Hint, SegmentButton, Segmented } from '../../../shared/AdminUi.style';
import { Switches } from './MenuItemForm.style';

type Target = 'category' | 'url' | 'none';

interface Props {
  initial?: AdminMenuItem;
  /** 1 = top bar, 2 = dropdown column / link, 3 = link in a column. */
  depth: number;
  /** Shown in the title, e.g. “Add to Planters & Pots”. */
  parentLabel?: string;
  categories: AdminCategory[];
  onSubmit: (input: MenuItemInput) => Promise<void>;
  onCancel: () => void;
}

const DEPTH_NAME = ['', 'menu item', 'dropdown entry', 'sub-link'];

const INTRO = [
  '',
  'Shown in the menu bar under the search box (and in the ☰ drawer on phones).',
  'Shown when its menu-bar item opens. Add sub-links to it and they open in a side list; a heading (no link) turns the dropdown into columns.',
  'Shown in the side list (or column) of a dropdown entry.',
];

export function MenuItemForm({ initial, depth, parentLabel, categories, onSubmit, onCancel }: Props) {
  const [label, setLabel] = useState(initial?.label ?? '');
  const [emoji, setEmoji] = useState(initial?.emoji ?? '');
  const [target, setTarget] = useState<Target>(initial?.categoryId ? 'category' : initial?.url ? 'url' : initial ? 'none' : 'category');
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [isHighlighted, setIsHighlighted] = useState(initial?.isHighlighted ?? false);
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  // A last-level link must go somewhere; headings only make sense where there can be children.
  const allowHeading = depth < 3;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(undefined);
    try {
      await onSubmit({
        label: label.trim(),
        emoji: emoji.trim() || null,
        categoryId: target === 'category' ? categoryId || null : null,
        url: target === 'url' ? url.trim() || null : null,
        isHighlighted,
        isActive,
      });
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  /** Picking a category fills an empty label with its name. */
  const pickCategory = (id: string) => {
    setCategoryId(id);
    const c = categories.find((x) => x.id === id);
    if (c && !label.trim()) setLabel(c.name);
  };

  const title = initial
    ? `Edit “${initial.label}”`
    : parentLabel
      ? `Add a ${DEPTH_NAME[depth]} to “${parentLabel}”`
      : 'New menu item';

  // Every category in tree order, indented by level.
  const options: { c: AdminCategory; depth: number }[] = [];
  const walk = (parentId: string | null, depth: number) =>
    categories
      .filter((c) => c.parentId === parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .forEach((c) => {
        options.push({ c, depth });
        walk(c.id, depth + 1);
      });
  walk(null, 0);
  const missingTarget = (target === 'category' && !categoryId) || (target === 'url' && !url.trim());

  return (
    <Form onSubmit={handleSubmit} aria-label={title}>
      <FormTitle id="menu-form-title">{title}</FormTitle>
      <FormIntro>{INTRO[depth]}</FormIntro>

      <Field as="div">
        <span>Goes to</span>
        <Segmented role="group" aria-label="Link type">
          <SegmentButton type="button" aria-pressed={target === 'category'} onClick={() => setTarget('category')}>
            A category
          </SegmentButton>
          <SegmentButton type="button" aria-pressed={target === 'url'} onClick={() => setTarget('url')}>
            A page or URL
          </SegmentButton>
          {allowHeading && (
            <SegmentButton type="button" aria-pressed={target === 'none'} onClick={() => setTarget('none')}>
              Nothing (heading)
            </SegmentButton>
          )}
        </Segmented>
      </Field>

      {target === 'category' && (
        <Field>
          Category
          <Select value={categoryId} onChange={(e) => pickCategory(e.target.value)} required>
            <option value="">Choose a category…</option>
            {options.map(({ c, depth }) => (
              <option key={c.id} value={c.id}>
                {depth ? `${'\u00A0\u00A0\u00A0'.repeat(depth)}↳ ` : `${c.icon} `}
                {c.name}
                {c.isActive ? '' : ' (hidden)'}
              </option>
            ))}
          </Select>
        </Field>
      )}
      {target === 'url' && (
        <Field>
          <span>Link <Hint>(a page here like /shop?search=ceramic, or https://…)</Hint></span>
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/shop?sort=newest" pattern="(/|https://).*" title="Start with / or https://" required />
        </Field>
      )}
      {target === 'none' && (
        <Hint>
          {depth === 1
            ? 'Clicking it just opens its dropdown. Add dropdown entries after saving.'
            : 'A column heading: add links under it after saving.'}
        </Hint>
      )}

      <FormRow>
        <Field>
          Label
          <Input value={label} onChange={(e) => setLabel(e.target.value)} required maxLength={MENU_LABEL_MAX_LENGTH} placeholder="Planters & Pots" />
        </Field>
        <Field>
          <span>Emoji <Hint>(optional)</Hint></span>
          <Input value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={8} placeholder="⚡" />
        </Field>
      </FormRow>

      <Switches>
        <Switch checked={isHighlighted} onChange={setIsHighlighted} label="Highlight (accent colour, e.g. Sale)" />
        <Switch checked={isActive} onChange={setIsActive} label="Show on the store" />
      </Switches>

      {error && <FormError role="alert">{error}</FormError>}

      <FormActions>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving || !label.trim() || missingTarget}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add'}
        </Button>
      </FormActions>
    </Form>
  );
}
