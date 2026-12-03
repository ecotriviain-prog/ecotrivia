import type { AdminCategory, AdminMenuItem, MenuItemInput } from '@ecotrivia/shared-utility';
import { MENU_MAX_DEPTH } from '@ecotrivia/shared-utility';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { Badge, BadgeTone, Button, FormError, Heading, Icon, IconButton, Loader, Modal, SearchInput, StatusMessage, Switch, Text } from '@/components';
import { invalidateNavMenu } from '@/hooks/useNavMenu';
import { PATHS } from '@/router/paths';
import { adminCategoriesApi, adminMenuApi } from '@/services';
import { HeaderActions, PageHeader, SearchBox, Stat, Stats, Toolbar, ToolbarEnd, Wrapper } from '../shared/AdminUi.style';
import { useExpanded } from '../shared/useExpanded';
import {
  Branch,
  Cell,
  EmptyRow,
  ExpandButton,
  ExpandSpacer,
  Glyph,
  LinkText,
  Muted,
  NameCell,
  NameText,
  OrderButtons,
  Table,
  TableWrap,
  Target,
  Td,
  Th,
  Tr,
} from '../shared/AdminTable.style';
import { MenuItemForm } from './components/menu-item-form';
import { Preview, PreviewBar, PreviewItem } from './MenuAdminPage.style';

type Editing =
  | null
  | { mode: 'new'; parent: AdminMenuItem | null; depth: number }
  | { mode: 'edit'; item: AdminMenuItem; depth: number };

const ADD_INSIDE = ['', 'Add to dropdown', 'Add sub-link'];

export function MenuAdminPage() {
  const [items, setItems] = useState<AdminMenuItem[]>();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();
  const [query, setQuery] = useState('');
  const expanded = useExpanded();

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
    if (editing?.mode === 'new') await adminMenuApi.create({ ...input, parentId: editing.parent?.id ?? null });
    else if (editing?.mode === 'edit') await adminMenuApi.update(editing.item.id, input);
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

  /** What this row is, in plain words. */
  const kind = (m: AdminMenuItem, depth: number): { label: string; tone: BadgeTone } => {
    if (depth === 1) return { label: 'Menu bar', tone: 'primary' };
    const isHeading = (x: AdminMenuItem) => !x.categoryId && !x.url;
    if (depth === 2) {
      if (isHeading(m)) return { label: 'Dropdown column', tone: 'secondary' };
      return childrenOf(m.id).length
        ? { label: 'Opens side list', tone: 'secondary' }
        : { label: 'Dropdown link', tone: 'secondary' };
    }
    const parent = items?.find((x) => x.id === m.parentId);
    return parent && isHeading(parent)
      ? { label: 'Link in column', tone: 'neutral' }
      : { label: 'Side-list link', tone: 'neutral' };
  };

  const goesTo = (m: AdminMenuItem): ReactNode => {
    if (m.categoryId) {
      return (
        <Target title="Category">
          <Icon name="tag" size={16} /> {m.categoryName ?? 'deleted category'}
        </Target>
      );
    }
    if (m.url) {
      return (
        <Target>
          <Icon name="external" size={16} /> <LinkText title={m.url}>{m.url}</LinkText>
        </Target>
      );
    }
    return <Muted>Only opens its dropdown</Muted>;
  };

  const q = query.trim().toLowerCase();
  const matchesDeep = (m: AdminMenuItem): boolean =>
    !q || m.label.toLowerCase().includes(q) || childrenOf(m.id).some(matchesDeep);

  /** Rows for a level, each followed by its children (depth-first, like the store menu). */
  const rows = (parentId: string | null, depth: number, parentHidden: boolean): ReactNode[] => {
    const siblings = childrenOf(parentId);
    return siblings.flatMap((m, i) => {
      if (!matchesDeep(m)) return [];
      const hidden = !m.isActive || parentHidden;
      const kids = childrenOf(m.id);
      const empty = !m.categoryId && !m.url && kids.length === 0;
      const k = kind(m, depth);
      const open = !!q || expanded.isOpen(m.id);
      return [
        <Tr key={m.id} $depth={depth - 1} $dimmed={hidden} $group={depth === 1 && i > 0} aria-busy={busyId === m.id}>
          <Td data-label="Order">
            <OrderButtons>
              <IconButton icon="chevronUp" size="sm" aria-label={`Move ${m.label} up`} disabled={i === 0 || !!busyId || !!q} onClick={() => move(siblings, i, -1)} />
              <IconButton icon="chevronDown" size="sm" aria-label={`Move ${m.label} down`} disabled={i === siblings.length - 1 || !!busyId || !!q} onClick={() => move(siblings, i, 1)} />
            </OrderButtons>
          </Td>
          <Td data-wide>
            <NameCell $depth={depth - 1}>
              {depth > 1 && <Branch aria-hidden>↳</Branch>}
              {kids.length > 0 ? (
                <ExpandButton
                  type="button"
                  aria-expanded={open}
                  aria-label={`${open ? 'Close' : 'Open'} ${m.label}`}
                  title={open ? 'Close' : `Show its ${kids.length} entries`}
                  onClick={() => expanded.toggle(m.id)}
                  disabled={!!q}
                >
                  <Icon name="chevronDown" size={18} />
                </ExpandButton>
              ) : (
                <ExpandSpacer aria-hidden />
              )}
              <Glyph $small={depth > 1} aria-hidden>{m.emoji || (m.categoryId ? '🏷️' : m.url ? '🔗' : '📂')}</Glyph>
              <NameText>
                <strong>{m.label}</strong>
                {kids.length > 0 && <small>{kids.length} inside</small>}
                {m.isHighlighted && <small>★ Accent colour</small>}
                {empty && <small>⚠️ Not shown yet: give it a link or add entries</small>}
              </NameText>
            </NameCell>
          </Td>
          <Td data-label="Shows as">
            <Cell $nowrap><Badge $tone={k.tone}>{k.label}</Badge></Cell>
          </Td>
          <Td data-label="Goes to">
            <Cell>{goesTo(m)}</Cell>
          </Td>
          <Td data-label="On store" data-keep>
            <Cell $nowrap>
              <Switch
                checked={m.isActive}
                aria-label={m.isActive ? `Hide ${m.label}` : `Show ${m.label}`}
                disabled={busyId === m.id}
                onChange={(isActive) => run(m.id, () => adminMenuApi.update(m.id, { isActive }))}
              />
              {m.isActive && parentHidden && <Muted>Parent is off</Muted>}
            </Cell>
          </Td>
          <Td data-label="Actions" data-keep $align="right">
            <Cell $align="right" $nowrap>
              {depth < MENU_MAX_DEPTH && (
                <Button
                  size="sm"
                  variant="ghost"
                  startIcon="plus"
                  title={ADD_INSIDE[depth]}
                  aria-label={`${ADD_INSIDE[depth]}: ${m.label}`}
                  onClick={() => {
                    expanded.reveal(m.id);
                    setEditing({ mode: 'new', parent: m, depth: depth + 1 });
                  }}
                  disabled={!!busyId}
                >
                  Add
                </Button>
              )}
              <IconButton icon="edit" aria-label={`Edit ${m.label}`} onClick={() => setEditing({ mode: 'edit', item: m, depth })} disabled={!!busyId} />
              <IconButton icon="trash" aria-label={`Delete ${m.label}`} onClick={() => remove(m)} disabled={!!busyId} />
            </Cell>
          </Td>
        </Tr>,
        ...(open ? rows(m.id, depth + 1, hidden) : []),
      ];
    });
  };

  const tops = childrenOf(null);
  const live = tops.filter((m) => m.isActive && (m.categoryId || m.url || childrenOf(m.id).some((c) => c.isActive)));
  const tableRows = items ? rows(null, 1, false) : [];
  const parentIds = (items ?? []).filter((m) => childrenOf(m.id).length).map((m) => m.id);

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Header menu</Heading>
          <Text tone="secondary">
            The menu under the store's search box (in the ☰ drawer on phones). A menu-bar item opens a dropdown. A
            dropdown entry can hold sub-links, which open in a side list (like Plants › Shop by Location); an entry with no
            link is a heading, and turns the dropdown into columns.
          </Text>
        </div>
        <HeaderActions>
          <Button variant="outlined" startIcon="external" onClick={() => window.open(PATHS.home, '_blank')}>View store</Button>
          <Button startIcon="plus" onClick={() => setEditing({ mode: 'new', parent: null, depth: 1 })}>New menu item</Button>
        </HeaderActions>
      </PageHeader>

      {items && (
        <Preview aria-label="Menu bar preview">
          <Text variant="labelMd" tone="muted">How the menu bar reads on the store</Text>
          {live.length ? (
            <PreviewBar>
              {live.map((m) => (
                <PreviewItem key={m.id} $highlight={m.isHighlighted}>
                  {m.emoji && <span aria-hidden>{m.emoji}</span>}
                  {m.label}
                  {childrenOf(m.id).some((c) => c.isActive) && <Icon name="chevronDown" size={14} />}
                </PreviewItem>
              ))}
            </PreviewBar>
          ) : (
            <Text tone="muted">Nothing is visible, so the store shows no menu bar.</Text>
          )}
        </Preview>
      )}

      {items && (
        <Toolbar>
          <Stats>
            <Stat><strong>{tops.length}</strong> menu-bar items</Stat>
            <Stat><strong>{items.length - tops.length}</strong> dropdown entries</Stat>
            {items.some((m) => !m.isActive) && <Stat><strong>{items.filter((m) => !m.isActive).length}</strong> hidden</Stat>}
          </Stats>
          <ToolbarEnd>
            <Button size="sm" variant="ghost" startIcon="chevronDown" onClick={() => expanded.expandAll(parentIds)} disabled={!!q}>Expand all</Button>
            <Button size="sm" variant="ghost" startIcon="chevronUp" onClick={expanded.collapseAll} disabled={!!q || expanded.openCount === 0}>Collapse all</Button>
            <SearchBox>
              <SearchInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a menu item" aria-label="Find a menu item" />
            </SearchBox>
          </ToolbarEnd>
        </Toolbar>
      )}

      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load the menu">{loadError}</StatusMessage>}
      {!items && !loadError && <Loader />}
      {items?.length === 0 && <StatusMessage icon="list" title="The menu is empty">Add a first item to show the menu bar.</StatusMessage>}

      {!!items?.length && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th $width="80px">Order</Th>
                <Th>Menu item</Th>
                <Th $width="150px">Shows as</Th>
                <Th>Goes to</Th>
                <Th $width="96px">On store</Th>
                <Th $align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {tableRows.length ? tableRows : (
                <tr><EmptyRow colSpan={6}>No menu item matches “{query}”.</EmptyRow></tr>
              )}
            </tbody>
          </Table>
        </TableWrap>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} labelledBy="menu-form-title" size="md">
        {editing && (
          <MenuItemForm
            key={editing.mode === 'edit' ? editing.item.id : `new-${editing.parent?.id ?? 'top'}`}
            initial={editing.mode === 'edit' ? editing.item : undefined}
            depth={editing.depth}
            parentLabel={editing.mode === 'new' ? editing.parent?.label : undefined}
            categories={categories}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </Wrapper>
  );
}
