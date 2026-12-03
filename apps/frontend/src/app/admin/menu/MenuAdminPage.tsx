import type { AdminCategory, AdminMenuItem, MenuItemInput } from '@ecotrivia/shared-utility';
import { MENU_MAX_DEPTH } from '@ecotrivia/shared-utility';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { Badge, Button, FormError, Heading, IconButton, Loader, StatusMessage, Switch, Text } from '@/components';
import { invalidateNavMenu } from '@/hooks/useNavMenu';
import { PATHS } from '@/router/paths';
import { adminCategoriesApi, adminMenuApi } from '@/services';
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
import { MenuItemForm } from './components/menu-item-form';

type Editing = null | { mode: 'new'; parentId: string | null } | { mode: 'edit'; id: string };

/** What a level is called in the UI. */
const LEVEL = ['Menu bar', 'Dropdown', 'Link'];
const ADD_INSIDE = ['', 'Add to dropdown', 'Add link'];

export function MenuAdminPage() {
  const [items, setItems] = useState<AdminMenuItem[]>();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();

  const load = useCallback(async () => {
    try {
      const [menu, cats] = await Promise.all([adminMenuApi.list(), adminCategoriesApi.list()]);
      setItems(menu);
      setCategories(cats);
      setLoadError(undefined);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const childrenOf = (parentId: string | null) =>
    (items ?? []).filter((m) => m.parentId === parentId).sort((a, b) => a.sortOrder - b.sortOrder);

  const run = async (id: string, action: () => Promise<unknown>) => {
    setBusyId(id);
    setActionError(undefined);
    try {
      await action();
      invalidateNavMenu();
      await load();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusyId(undefined);
    }
  };

  const handleSubmit = async (input: MenuItemInput) => {
    if (editing?.mode === 'new') await adminMenuApi.create({ ...input, parentId: editing.parentId });
    else if (editing?.mode === 'edit') await adminMenuApi.update(editing.id, input);
    setEditing(null);
    invalidateNavMenu();
    await load();
  };

  const move = (siblings: AdminMenuItem[], index: number, delta: -1 | 1) => {
    const ids = siblings.map((m) => m.id);
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    run(siblings[index].id, () => adminMenuApi.reorder(siblings[index].parentId, ids));
  };

  const remove = (m: AdminMenuItem) => {
    const kids = childrenOf(m.id).length;
    const extra = kids ? ` and the ${kids} entr${kids === 1 ? 'y' : 'ies'} inside it` : '';
    if (window.confirm(`Delete “${m.label}”${extra}? This can't be undone.`)) run(m.id, () => adminMenuApi.remove(m.id));
  };

  const target = (m: AdminMenuItem) => {
    if (m.categoryId) return `→ Category: ${m.categoryName ?? 'deleted category'}`;
    if (m.url) return `→ ${m.url}`;
    return 'Heading — opens its dropdown';
  };

  const form = (depth: number, initial?: AdminMenuItem, parentLabel?: string) => (
    <MenuItemForm
      initial={initial}
      depth={depth}
      parentLabel={parentLabel}
      categories={categories}
      onSubmit={handleSubmit}
      onCancel={() => setEditing(null)}
    />
  );

  /** Rows for one level, each followed by its children and any "add inside" form. */
  const renderLevel = (parent: AdminMenuItem | null, depth: number, parentHidden: boolean): ReactNode[] => {
    const siblings = childrenOf(parent?.id ?? null);
    const out: ReactNode[] = [];
    siblings.forEach((m, i) => {
      const hidden = !m.isActive || parentHidden;
      const linkBroken = !m.categoryId && !m.url && childrenOf(m.id).length === 0;
      if (editing?.mode === 'edit' && editing.id === m.id) {
        out.push(<FormSlot key={m.id} $depth={depth - 1}>{form(depth, m)}</FormSlot>);
      } else {
        out.push(
          <TreeRow key={m.id} $depth={depth - 1} $dimmed={hidden} aria-busy={busyId === m.id}>
            <Order>
              <IconButton icon="chevronUp" size="sm" aria-label={`Move ${m.label} up`} disabled={i === 0 || !!busyId} onClick={() => move(siblings, i, -1)} />
              <IconButton icon="chevronDown" size="sm" aria-label={`Move ${m.label} down`} disabled={i === siblings.length - 1 || !!busyId} onClick={() => move(siblings, i, 1)} />
            </Order>
            <Glyph aria-hidden>{m.emoji || (m.categoryId ? '🏷️' : m.url ? '🔗' : '📂')}</Glyph>
            <Main>
              <strong>
                {m.label}
                <Badge $tone="secondary">{LEVEL[depth - 1]}</Badge>
                {m.isHighlighted && <Badge $tone="tertiary">Highlighted</Badge>}
                {!m.isActive && <Badge $tone="neutral">Hidden</Badge>}
                {m.isActive && parentHidden && <Badge $tone="neutral">Hidden with parent</Badge>}
                {linkBroken && <Badge $tone="error">Not shown: no link or entries</Badge>}
              </strong>
              <Meta>{target(m)}</Meta>
            </Main>
            <RowActions>
              {depth < MENU_MAX_DEPTH && (
                <Button size="sm" variant="ghost" startIcon="plus" onClick={() => setEditing({ mode: 'new', parentId: m.id })} disabled={!!busyId}>
                  {ADD_INSIDE[depth]}
                </Button>
              )}
              <Switch
                checked={m.isActive}
                aria-label={m.isActive ? `Hide ${m.label}` : `Show ${m.label}`}
                disabled={busyId === m.id}
                onChange={(isActive) => run(m.id, () => adminMenuApi.update(m.id, { isActive }))}
              />
              <IconButton icon="edit" aria-label={`Edit ${m.label}`} onClick={() => setEditing({ mode: 'edit', id: m.id })} disabled={!!busyId} />
              <IconButton icon="trash" aria-label={`Delete ${m.label}`} onClick={() => remove(m)} disabled={!!busyId} />
            </RowActions>
          </TreeRow>,
        );
      }
      out.push(...renderLevel(m, depth + 1, hidden));
    });
    if (parent && editing?.mode === 'new' && editing.parentId === parent.id) {
      out.push(<FormSlot key={`new-${parent.id}`} $depth={depth - 1}>{form(depth, undefined, parent.label)}</FormSlot>);
    }
    return out;
  };

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Header menu</Heading>
          <Text tone="secondary">
            The menu under the store's search bar (and in the ☰ drawer on phones). Each item can open a dropdown
            with columns of links. Links can go to a category or any page.
          </Text>
        </div>
        <HeaderActions>
          <Button variant="outlined" startIcon="external" onClick={() => window.open(PATHS.home, '_blank')}>View store</Button>
          <Button startIcon="plus" onClick={() => setEditing({ mode: 'new', parentId: null })}>New menu item</Button>
        </HeaderActions>
      </PageHeader>

      {editing?.mode === 'new' && editing.parentId === null && form(1)}
      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load the menu">{loadError}</StatusMessage>}
      {!items && !loadError && <Loader />}
      {items?.length === 0 && <StatusMessage icon="list" title="The menu is empty">Add a first item to show the menu bar.</StatusMessage>}

      {!!items?.length && <TreeList>{renderLevel(null, 1, false)}</TreeList>}
    </Wrapper>
  );
}
