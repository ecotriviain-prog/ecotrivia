import type { AdminCategory, CategoryInput } from '@ecotrivia/shared-utility';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { Badge, Button, FormError, Heading, IconButton, Loader, StatusMessage, Switch, Text } from '@/components';
import { invalidateNavMenu } from '@/hooks/useNavMenu';
import { PATHS } from '@/router/paths';
import { adminCategoriesApi } from '@/services';
import {
  FormSlot,
  Glyph,
  HeaderActions,
  Main,
  Meta,
  Order,
  PageHeader,
  RowActions,
  TreeList,
  TreeRow,
  Wrapper,
} from '../shared/AdminUi.style';
import { CategoryForm } from './components/category-form';

/** What the inline form is doing. */
type Editing = null | { mode: 'new'; parentId: string | null } | { mode: 'edit'; id: string };

const bySort = (a: AdminCategory, b: AdminCategory) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);

export function CategoriesAdminPage() {
  const [items, setItems] = useState<AdminCategory[]>();
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();

  const load = useCallback(async () => {
    try {
      setItems(await adminCategoriesApi.list());
      setLoadError(undefined);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (id: string, action: () => Promise<unknown>) => {
    setBusyId(id);
    setActionError(undefined);
    try {
      await action();
      invalidateNavMenu(); // menu links to categories
      await load();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusyId(undefined);
    }
  };

  const tops = (items ?? []).filter((c) => !c.parentId).sort(bySort);
  const childrenOf = (id: string) => (items ?? []).filter((c) => c.parentId === id).sort(bySort);

  const handleSubmit = async (input: CategoryInput) => {
    if (editing?.mode === 'new') await adminCategoriesApi.create(input);
    else if (editing?.mode === 'edit') await adminCategoriesApi.update(editing.id, input);
    setEditing(null);
    invalidateNavMenu();
    await load();
  };

  const move = (siblings: AdminCategory[], index: number, delta: -1 | 1) => {
    const ids = siblings.map((c) => c.id);
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    run(siblings[index].id, () => adminCategoriesApi.reorder(siblings[index].parentId, ids));
  };

  const remove = (c: AdminCategory) => {
    if (window.confirm(`Delete “${c.name}”? This can't be undone.`)) run(c.id, () => adminCategoriesApi.remove(c.id));
  };

  const form = (initial?: AdminCategory, parentId: string | null = null) => (
    <CategoryForm
      initial={initial}
      parentId={parentId}
      parents={tops}
      onSubmit={handleSubmit}
      onCancel={() => setEditing(null)}
    />
  );

  const row = (c: AdminCategory, siblings: AdminCategory[], i: number, depth: number, parentHidden = false) => {
    if (editing?.mode === 'edit' && editing.id === c.id) {
      return <FormSlot key={c.id} $depth={depth}>{form(c)}</FormSlot>;
    }
    const hidden = !c.isActive || parentHidden;
    return (
      <TreeRow key={c.id} $depth={depth} $dimmed={hidden} aria-busy={busyId === c.id}>
        <Order>
          <IconButton icon="chevronUp" size="sm" aria-label={`Move ${c.name} up`} disabled={i === 0 || !!busyId} onClick={() => move(siblings, i, -1)} />
          <IconButton icon="chevronDown" size="sm" aria-label={`Move ${c.name} down`} disabled={i === siblings.length - 1 || !!busyId} onClick={() => move(siblings, i, 1)} />
        </Order>
        <Glyph aria-hidden>{c.icon}</Glyph>
        <Main>
          <strong>
            {c.name}
            {!c.isActive && <Badge $tone="neutral">Hidden</Badge>}
            {c.isActive && parentHidden && <Badge $tone="neutral">Hidden with parent</Badge>}
          </strong>
          <Meta>
            /{c.slug} · {c.productCount} product{c.productCount === 1 ? '' : 's'}
            {depth === 0 && c.childCount > 0 && ` · ${c.childCount} subcategor${c.childCount === 1 ? 'y' : 'ies'}`}
          </Meta>
        </Main>
        <RowActions>
          {depth === 0 && (
            <Button size="sm" variant="ghost" startIcon="plus" onClick={() => setEditing({ mode: 'new', parentId: c.id })} disabled={!!busyId}>
              Sub
            </Button>
          )}
          <Switch
            checked={c.isActive}
            aria-label={c.isActive ? `Hide ${c.name}` : `Show ${c.name}`}
            disabled={busyId === c.id}
            onChange={(isActive) => run(c.id, () => adminCategoriesApi.update(c.id, { isActive }))}
          />
          <IconButton icon="edit" aria-label={`Edit ${c.name}`} onClick={() => setEditing({ mode: 'edit', id: c.id })} disabled={!!busyId} />
          <IconButton icon="trash" aria-label={`Delete ${c.name}`} onClick={() => remove(c)} disabled={!!busyId} />
        </RowActions>
      </TreeRow>
    );
  };

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Categories</Heading>
          <Text tone="secondary">
            Group products for the shop page and menu. A category can hold subcategories one level deep; hidden ones
            disappear from the store but keep their products.
          </Text>
        </div>
        <HeaderActions>
          <Button variant="outlined" startIcon="external" onClick={() => window.open(PATHS.shop, '_blank')}>View shop</Button>
          <Button startIcon="plus" onClick={() => setEditing({ mode: 'new', parentId: null })}>New category</Button>
        </HeaderActions>
      </PageHeader>

      {editing?.mode === 'new' && editing.parentId === null && form(undefined, null)}
      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load categories">{loadError}</StatusMessage>}
      {!items && !loadError && <Loader />}
      {items?.length === 0 && <StatusMessage icon="shapes" title="No categories yet">Add one to start organising products.</StatusMessage>}

      {tops.length > 0 && (
        <TreeList>
          {tops.map((c, i) => {
            const kids = childrenOf(c.id);
            return (
              <Fragment key={c.id}>
                {row(c, tops, i, 0)}
                {kids.map((k, j) => row(k, kids, j, 1, !c.isActive))}
                {editing?.mode === 'new' && editing.parentId === c.id && (
                  <FormSlot $depth={1}>{form(undefined, c.id)}</FormSlot>
                )}
              </Fragment>
            );
          })}
        </TreeList>
      )}
    </Wrapper>
  );
}
